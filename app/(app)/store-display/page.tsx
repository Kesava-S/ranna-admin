"use client"

import { useState } from "react"
import {
  Eye, ShoppingBag, Calendar, Upload,
  FileText, FileImage, FileType2, ExternalLink, Download, Info, Loader2,
} from "lucide-react"
import { toast } from "sonner"
import { useMockData } from "@/hooks/useMockData"
import { useAuth } from "@/hooks/useAuth"
import { PageHeader } from "@/components/shared/PageHeader"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"

// ── Item definitions ──────────────────────────────────────────────────────────
type FileEntry = { label?: string; path: string; type: "image" | "pdf" | "doc" }

type DisplayItem = {
  id: string
  num: number
  name: string
  category: string
  files?: FileEntry[]
  reference?: string
  note?: string
}

const DISPLAY_ITEMS: DisplayItem[] = [
  { id:"D1",  num:1,  name:"CCTV Monitoring",                               category:"Security",   files:[{ path:"/store-display/D.1 Cctv Poster.webp",                                           type:"image" }] },
  { id:"D2",  num:2,  name:"Insurance Poster",                               category:"Legal",      reference:"Ref A.3" },
  { id:"D3",  num:3,  name:"Council Star Rating Sticker",                    category:"Legal",      reference:"Ref A.2a" },
  { id:"D4",  num:4,  name:"Fire Exit Signage (a, b, c) × 3",               category:"Fire Safety",files:[{ label:"Right", path:"/store-display/D.4a FireExit right.jpeg", type:"image" },{ label:"Left", path:"/store-display/D.4b FireExit left.jpeg", type:"image" },{ label:"Up", path:"/store-display/D.4c FireExit up.jpeg", type:"image" }] },
  { id:"D5",  num:5,  name:"Keep Clear Sign",                                category:"Safety",     files:[{ path:"/store-display/D.5 KeepClear.jpg",                                              type:"image" }] },
  { id:"D6",  num:6,  name:"Staff Certificate (Food & Hygiene)",             category:"Food Safety",files:[{ path:"/store-display/D.6 StaffPoster(F&H).png",                                       type:"image" }] },
  { id:"D7",  num:7,  name:"Health and Safety Poster (Government)",          category:"Legal",      files:[{ path:"/store-display/D.7 Health and Safety Poster.jpg",                               type:"image" }] },
  { id:"D8",  num:8,  name:"Staff Contact Poster",                           category:"Staff",      files:[{ path:"/store-display/D.8 Emergency Contact List.docx",                                type:"doc"   }] },
  { id:"D9",  num:9,  name:"First Aid Poster",                               category:"Safety",     files:[{ path:"/store-display/D.9 First_Aid1.jpg", type:"image" },{ label:"Template", path:"/store-display/FirstAidPoster.docx", type:"doc" }] },
  { id:"D10", num:10, name:"Allergy Poster",                                 category:"Food Safety",files:[{ path:"/store-display/D.10 Allegy display.JPG",                                        type:"image" }] },
  { id:"D11", num:11, name:"Staff Hygiene Rules — Personal Hygiene",         category:"Food Safety",files:[{ path:"/store-display/D.11 Personal_Hygiene.jpg",                                      type:"image" }] },
  { id:"D12", num:12, name:"Fire Safety Instruction",                        category:"Fire Safety",reference:"Ref E.a.3a", files:[{ path:"/store-display/EmergencyInstructions.docx",             type:"doc"   }] },
  { id:"D13", num:13, name:"Fire Evacuation Exit Plan Drawing",              category:"Fire Safety",reference:"Ref E.a.3b" },
  { id:"D14", num:14, name:"No Smoking",                                     category:"Legal",      files:[{ path:"/store-display/D.14 NoSmoking.gif",                                             type:"image" }] },
  { id:"D15", num:15, name:"Key to Safer Food Poster",                       category:"Food Safety",files:[{ path:"/store-display/D.15 key to safer food.jpg",                                    type:"image" }] },
  { id:"D16", num:16, name:"Dangerous Machine Poster",                       category:"Safety",     files:[{ path:"/store-display/D.16 Dangerous machine.jpg",                                    type:"image" }] },
  { id:"D17", num:17, name:"Food Prep and Storage Poster",                   category:"Food Safety",files:[{ path:"/store-display/D.17 food preparation and storage.jpg",                         type:"image" }] },
  { id:"D18", num:18, name:"Refrigerator Rule",                              category:"Food Safety",files:[{ path:"/store-display/D.18 RefregRules.png",                                          type:"image" }] },
  { id:"D19", num:19, name:"Food Production Area Poster",                    category:"Food Safety",files:[{ path:"/store-display/D.19 food production area.jpg",                                 type:"image" }] },
  { id:"D20", num:20, name:"Food Preparation Area",                          category:"Food Safety",files:[{ path:"/store-display/D.20 FoodPrepArea.png",                                         type:"image" }] },
  { id:"D21", num:21, name:"Hand Wash Poster",                               category:"Hygiene",    files:[{ path:"/store-display/D.21 Handwashing_poster.png",                                   type:"image" }] },
  { id:"D22", num:22, name:"Chopping Board Colours",                         category:"Food Safety",files:[{ path:"/store-display/D.22 ChoppingBoards.png",                                       type:"image" }] },
  { id:"D23", num:23, name:"No Outside Food / Drinks",                       category:"Food Safety",files:[{ path:"/store-display/D.23 No_OutsideFood.png",                                       type:"image" }] },
  { id:"D24", num:24, name:"Safer Use of Knives",                            category:"Safety",     files:[{ path:"/store-display/D.24 Knives.png",                                               type:"image" }] },
  { id:"D25", num:25, name:"Cross Contamination Poster",                     category:"Food Safety",files:[{ path:"/store-display/D.25 Cross_Contamination.png",                                  type:"image" }] },
  { id:"D26", num:26, name:"Staff Beyond This Point — No Customers",         category:"Staff",      files:[{ path:"/store-display/D.26 StaffOnly.png",                                            type:"image" }] },
  { id:"D27", num:27, name:"Anti-Bullying Poster",                           category:"Staff",      files:[{ path:"/store-display/D.27 Anti - Bullying.png",                                      type:"image" }] },
  { id:"D28", num:28, name:"All Food Must Be Covered",                       category:"Food Safety",files:[{ path:"/store-display/D.28 all food must be covered.docx",                            type:"doc"   }] },
  { id:"D29", num:29, name:"Allergy Poster Notice",                          category:"Food Safety",files:[{ path:"/store-display/D.29 allergen-signage.pdf",                                     type:"pdf"   }] },
  { id:"D30", num:30, name:"Staff Toilet Notice",                            category:"Hygiene",    files:[{ path:"/store-display/D.30 staff toilet message.docx",                                type:"doc"   }] },
  { id:"D31", num:31, name:"No Food from Outside for Customer",              category:"Food Safety",files:[{ path:"/store-display/D.31.  No Food from Outside for Customer.docx",                 type:"doc"   }] },
  { id:"D32", num:32, name:"Food Safety Checklist",                          category:"Food Safety",files:[{ path:"/store-display/D.32 food safety checklist.jpg",                                type:"image" }] },
  { id:"D33", num:33, name:"Keep Food Safe Hygiene",                         category:"Food Safety",files:[{ path:"/store-display/D.33 keep food safe hydgine.jpg",                               type:"image" }] },
  { id:"D34", num:34, name:"Delivery Driver Windscreen Display Notice",      category:"Operations", files:[{ path:"/store-display/D.34 delivery parking windscreen notice for vehicle.docx",      type:"doc"   }] },
  { id:"D35", num:35, name:"Food and Hygiene Checklist",                     category:"Food Safety",files:[{ path:"/store-display/D.35 Food and Hygiene check list.docx",                         type:"doc"   }] },
  { id:"D36", num:36, name:"Drink Prep Display",                             category:"Operations", files:[{ path:"/store-display/D.36 Drink Prep.docx",                                          type:"doc"   }] },
  { id:"D37", num:37, name:"Paperwork Checklist",                            category:"Operations", note:"Keep in the black folder" },
  { id:"D38", num:38, name:"Opening and Closing Daily",                      category:"Operations", reference:"Ref CB.9" },
  { id:"D39", num:39, name:"Weekly Task for Front Staff",                    category:"Staff",      reference:"Ref CB.10" },
  { id:"D40", num:40, name:"Monthly & Yearly Front Staff Cleaning",          category:"Cleaning",   reference:"Ref CB.11" },
  { id:"D41", num:41, name:"Weekly Task for Kitchen Staff",                  category:"Cleaning",   reference:"Ref CC.4" },
  { id:"D42", num:42, name:"Monthly & Yearly Kitchen Staff Cleaning",        category:"Cleaning",   reference:"Ref CC.5" },
  { id:"D43", num:43, name:"Health and Safety Statement",                    category:"Legal",      reference:"Ref E.a.1", files:[{ path:"/store-display/H&S-Stmt.doc",                           type:"doc"   }] },
  { id:"D44", num:44, name:"Equal Diversity Policy Statement",               category:"Legal",      reference:"Ref E.a.5", files:[{ path:"/store-display/Equal opportunity and diversity statement.doc", type:"doc" }] },
]

// ── Helpers ───────────────────────────────────────────────────────────────────
function fileIcon(type: FileEntry["type"]) {
  if (type === "image") return <FileImage className="h-3 w-3" />
  if (type === "pdf")   return <FileType2  className="h-3 w-3" />
  return                       <FileText   className="h-3 w-3" />
}

function fileBadgeColor(type: FileEntry["type"]) {
  if (type === "image") return "bg-emerald-50 text-emerald-700 border-emerald-200"
  if (type === "pdf")   return "bg-red-50 text-red-700 border-red-200"
  return                       "bg-blue-50 text-blue-700 border-blue-200"
}

function fileLabel(f: FileEntry) {
  if (f.label) return f.label
  if (f.type === "image") return "View"
  if (f.type === "pdf")   return "PDF"
  return "Doc"
}

// ── Image Lightbox ────────────────────────────────────────────────────────────
function ImageLightbox({ src, title, onClose }: { src: string; title: string; open?: boolean; onClose: () => void }) {
  return (
    <Dialog open onOpenChange={o => { if (!o) onClose() }}>
      <DialogContent className="max-w-3xl p-0 overflow-hidden">
        <DialogHeader className="px-4 pt-4 pb-2">
          <DialogTitle className="text-sm font-semibold">{title}</DialogTitle>
        </DialogHeader>
        <div className="flex items-center justify-center bg-muted/30 min-h-[300px] max-h-[70vh] overflow-auto p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={title}
            className="max-w-full max-h-[60vh] object-contain rounded"
          />
        </div>
        <div className="px-4 py-3 border-t flex justify-between items-center">
          <span className="text-xs text-muted-foreground truncate">{src.split("/").pop()}</span>
          <a href={src} download target="_blank" rel="noopener noreferrer">
            <Button variant="outline" size="sm">
              <Download className="h-3.5 w-3.5 mr-1" /> Download
            </Button>
          </a>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ── Order Dialog ──────────────────────────────────────────────────────────────
function OrderDialog({ item, branch, onClose }: { item: DisplayItem; branch: string; open?: boolean; onClose: () => void }) {
  const [sending, setSending] = useState(false)

  const message = `Hi, we need to reorder the following display item for our ${branch} branch:\n\n• ${item.name} (Item D${item.num})\n\nPlease confirm availability and price. Thank you.`

  const handleWhatsApp = async () => {
    const base = process.env.NEXT_PUBLIC_N8N_WEBHOOK_URL
    if (!base) {
      toast.error("WhatsApp webhook URL not configured — add NEXT_PUBLIC_N8N_WEBHOOK_URL to .env.local")
      return
    }
    const webhookUrl = base.replace(/\/$/, "") + "/order-service-display"

    setSending(true)
    try {
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          item_id:    `D${item.num}`,
          item_name:  item.name,
          category:   item.category,
          branch,
          message,
        }),
      })

      if (!res.ok) throw new Error(`Webhook returned ${res.status}`)
      toast.success("WhatsApp message sent via n8n")
      onClose()
    } catch (err) {
      toast.error("Failed to send — check n8n webhook or network")
    } finally {
      setSending(false)
    }
  }

  return (
    <Dialog open onOpenChange={o => { if (!o) onClose() }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Order / Reprint Request</DialogTitle>
          <DialogDescription className="text-sm">
            Place a reorder for <span className="font-semibold">{item.name}</span> at {branch}.
          </DialogDescription>
        </DialogHeader>
        <div className="rounded-lg bg-muted/40 border p-3 text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
          <p className="font-medium text-foreground mb-1">Message to be sent:</p>
          <p>{message}</p>
        </div>
        <div className="flex gap-2 pt-1">
          <Button
            className="flex-1 bg-[#25D366] hover:bg-[#20bd59] text-white border-0"
            size="sm"
            disabled={sending}
            onClick={handleWhatsApp}
          >
            {sending
              ? <><Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />Sending…</>
              : "Send via WhatsApp"
            }
          </Button>
          <Button variant="outline" className="flex-1" size="sm" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function StoreDisplayPage() {
  const { user } = useAuth()
  const { storeChecks, updateStoreCheck } = useMockData()

  const [confirmSignoff, setConfirmSignoff] = useState<string | null>(null)
  const [lightbox, setLightbox]             = useState<{ src: string; title: string } | null>(null)
  const [orderItem, setOrderItem]           = useState<{ item: DisplayItem; branch: string } | null>(null)

  const getCheck = (item: DisplayItem) => {
    if (storeChecks[item.id]) return storeChecks[item.id]
    const hasFiles = (item.files?.length ?? 0) > 0
    return {
      status:       (hasFiles ? "Displayed" : "Missing") as "Displayed" | "Missing" | "Needs Replacing",
      last_checked: hasFiles ? "2026-05-28" : "",
      photo:        null,
    }
  }

  const displayed = DISPLAY_ITEMS.filter(i => getCheck(i).status === "Displayed").length
  const missing   = DISPLAY_ITEMS.filter(i => getCheck(i).status === "Missing").length
  const replacing = DISPLAY_ITEMS.filter(i => getCheck(i).status === "Needs Replacing").length
  const pct       = Math.round((displayed / DISPLAY_ITEMS.length) * 100)

  const handleSignoff = () => {
    DISPLAY_ITEMS.forEach(item => updateStoreCheck(item.id, "all", { status: "Displayed" }))
    toast.success("Monthly sign-off completed")
    setConfirmSignoff(null)
  }

  const handleView = (f: FileEntry, itemName: string) => {
    if (f.type === "image") {
      setLightbox({ src: encodeURI(f.path), title: itemName })
    } else {
      window.open(encodeURI(f.path), "_blank")
    }
  }

  return (
    <div>
      <PageHeader title="Store Display" description="Poster & Signage Checklist — 44 required items" />

      {/* Summary bar */}
      <div className="mb-4 p-4 border rounded-lg bg-card space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <p className="text-sm text-muted-foreground">
              <span className="text-emerald-600 font-medium">{displayed} displayed</span>
              {" · "}
              <span className="text-destructive font-medium">{missing} missing</span>
              {" · "}
              <span className="text-amber-600 font-medium">{replacing} needs replacing</span>
            </p>
          </div>
          {user?.role !== "staff" && (
            <Button variant="outline" size="sm" onClick={() => setConfirmSignoff("all")}>
              <Calendar className="h-4 w-4 mr-1" /> Monthly Sign-Off
            </Button>
          )}
        </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Display compliance</span>
                    <span className="font-semibold">{pct}%</span>
                  </div>
                  <Progress value={pct} className="h-2" />
                </div>
              </div>

              {/* Table */}
              <div className="border rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/40 border-b">
                      <tr>
                        <th className="text-left px-3 py-3 text-xs font-semibold text-muted-foreground uppercase w-10">#</th>
                        <th className="text-left px-3 py-3 text-xs font-semibold text-muted-foreground uppercase">Poster / Sign</th>
                        <th className="text-left px-3 py-3 text-xs font-semibold text-muted-foreground uppercase hidden md:table-cell">Category</th>
                        <th className="text-left px-3 py-3 text-xs font-semibold text-muted-foreground uppercase">Documents</th>
                        <th className="text-left px-3 py-3 text-xs font-semibold text-muted-foreground uppercase">Status</th>
                        <th className="text-left px-3 py-3 text-xs font-semibold text-muted-foreground uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {DISPLAY_ITEMS.map(item => {
                        const check = getCheck(item)
                        return (
                          <tr key={item.id} className="hover:bg-muted/20 transition-colors">

                            {/* # */}
                            <td className="px-3 py-2.5 text-xs text-muted-foreground font-mono">{item.num}</td>

                            {/* Name */}
                            <td className="px-3 py-2.5">
                              <div className="flex flex-col gap-0.5">
                                <span className="font-medium text-sm leading-tight">{item.name}</span>
                                {item.reference && (
                                  <span className="text-[0.7rem] text-amber-600 font-medium">{item.reference}</span>
                                )}
                                {item.note && (
                                  <span className="text-[0.7rem] text-muted-foreground flex items-center gap-1">
                                    <Info className="h-3 w-3" />{item.note}
                                  </span>
                                )}
                              </div>
                            </td>

                            {/* Category */}
                            <td className="px-3 py-2.5 hidden md:table-cell">
                              <Badge variant="secondary" className="text-[0.7rem] font-normal py-0 px-1.5">
                                {item.category}
                              </Badge>
                            </td>

                            {/* Documents / View buttons */}
                            <td className="px-3 py-2.5">
                              {item.files && item.files.length > 0 ? (
                                <div className="flex flex-wrap gap-1">
                                  {item.files.map((f, fi) => (
                                    <button
                                      key={fi}
                                      onClick={() => handleView(f, item.name)}
                                      className={`inline-flex items-center gap-1 text-[0.7rem] font-medium px-2 py-0.5 rounded border transition-colors hover:opacity-80 cursor-pointer ${fileBadgeColor(f.type)}`}
                                    >
                                      {fileIcon(f.type)}
                                      {fileLabel(f)}
                                      {f.type === "image" ? (
                                        <Eye className="h-2.5 w-2.5 opacity-60" />
                                      ) : (
                                        <ExternalLink className="h-2.5 w-2.5 opacity-60" />
                                      )}
                                    </button>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-xs text-muted-foreground/50">—</span>
                              )}
                            </td>

                            {/* Status */}
                            <td className="px-3 py-2.5">
                              {user?.role !== "staff" ? (
                                <Select
                                  value={check.status}
                                  onValueChange={v => {
                                    updateStoreCheck(item.id, "all", { status: v as "Displayed" | "Missing" | "Needs Replacing" })
                                    toast.success("Status updated")
                                  }}
                                >
                                  <SelectTrigger className="h-7 w-36 text-xs">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="Displayed">Displayed</SelectItem>
                                    <SelectItem value="Missing">Missing</SelectItem>
                                    <SelectItem value="Needs Replacing">Needs Replacing</SelectItem>
                                  </SelectContent>
                                </Select>
                              ) : (
                                <StatusBadge status={check.status} />
                              )}
                            </td>

                            {/* Actions */}
                            <td className="px-3 py-2.5">
                              <div className="flex items-center gap-1.5">
                                {/* Order button */}
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-7 px-2 text-xs gap-1"
                                  onClick={() => setOrderItem({ item, branch: user?.branch ?? "Head Office" })}
                                >
                                  <ShoppingBag className="h-3 w-3" /> Order
                                </Button>

                                {/* Photo upload (manager/admin only) */}
                                {user?.role !== "staff" && (
                                  <label className="cursor-pointer inline-flex">
                                    <Input
                                      type="file"
                                      accept="image/*"
                                      className="hidden"
                                      onChange={e => {
                                        const file = e.target.files?.[0]
                                        if (file) {
                                          updateStoreCheck(item.id, "all", { photo: file.name })
                                          toast.success(`Photo attached: ${file.name}`)
                                        }
                                      }}
                                    />
                                    <Button variant="ghost" size="icon" className="h-7 w-7 pointer-events-none" title="Attach photo">
                                      <Upload className="h-3 w-3" />
                                    </Button>
                                  </label>
                                )}

                                {check.photo && (
                                  <span className="text-[0.7rem] text-muted-foreground truncate max-w-[60px]" title={check.photo}>
                                    📎 {check.photo}
                                  </span>
                                )}
                              </div>
                            </td>

                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
      </div>

      {/* Modals */}
      {lightbox && (
        <ImageLightbox
          open
          src={lightbox.src}
          title={lightbox.title}
          onClose={() => setLightbox(null)}
        />
      )}

      {orderItem && (
        <OrderDialog
          open
          item={orderItem.item}
          branch={orderItem.branch}
          onClose={() => setOrderItem(null)}
        />
      )}

      <ConfirmDialog
        open={!!confirmSignoff}
        onOpenChange={o => { if (!o) setConfirmSignoff(null) }}
        title="Monthly Sign-Off"
        description={`This will mark all ${DISPLAY_ITEMS.length} items as "Displayed" and record today's date. Continue?`}
        confirmLabel="Sign Off"
        onConfirm={() => confirmSignoff && handleSignoff()}
      />
    </div>
  )
}
