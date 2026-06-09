import { NextRequest, NextResponse } from 'next/server'
import { DeleteObjectCommand } from '@aws-sdk/client-s3'
import { r2Client, R2_BUCKET } from '@/lib/r2/client'

export async function DELETE(request: NextRequest) {
  try {
    const { key } = await request.json()
    if (!key) {
      return NextResponse.json({ error: 'Missing file key' }, { status: 400 })
    }
    await r2Client.send(new DeleteObjectCommand({
      Bucket: R2_BUCKET,
      Key: key,
    }))
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('R2 documents delete error:', error)
    return NextResponse.json({ error: 'Delete failed' }, { status: 500 })
  }
}
