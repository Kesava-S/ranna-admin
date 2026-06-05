import { NextRequest, NextResponse } from 'next/server'
import { PutObjectCommand } from '@aws-sdk/client-s3'
import { r2Client, R2_BUCKET, R2_PUBLIC_URL } from '@/lib/r2/client'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const branch = formData.get('branch') as string
    const posterId = formData.get('posterId') as string

    if (!file || !branch || !posterId) {
      return NextResponse.json(
        { error: 'Missing file, branch, or posterId' },
        { status: 400 }
      )
    }

    // Validate file type — images and PDFs only
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Only JPG, PNG, WEBP, and PDF files are allowed' },
        { status: 400 }
      )
    }

    // Max file size: 10MB
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File size must be under 10MB' },
        { status: 400 }
      )
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const ext = file.name.split('.').pop()
    const key = `store-display/${branch.toLowerCase()}/${posterId}/${Date.now()}.${ext}`

    await r2Client.send(new PutObjectCommand({
      Bucket: R2_BUCKET,
      Key: key,
      Body: buffer,
      ContentType: file.type,
      Metadata: {
        branch,
        posterId,
        uploadedAt: new Date().toISOString(),
      }
    }))

    const publicUrl = `${R2_PUBLIC_URL}/${key}`

    return NextResponse.json({
      success: true,
      url: publicUrl,
      key,
    })

  } catch (error) {
    console.error('R2 upload error:', error)
    return NextResponse.json(
      { error: 'Upload failed. Please try again.' },
      { status: 500 }
    )
  }
}
