"use client"

import { PageHeader } from "@/components/shared/PageHeader"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import { Eye, Edit2 } from "lucide-react"

const BRANCHES = [
  { id: 1, name: "Ranna Wembley",       address: "123 High Rd, Wembley, HA9 7AA",     manager: "Aisha Patel",   status: "Active" },
  { id: 2, name: "Ranna Harrow",        address: "45 Station Rd, Harrow, HA1 2TT",    manager: "James Okonkwo", status: "Active" },
  { id: 3, name: "Ranna Edgware",       address: "88 Burnt Oak Broadway, HA8 5EP",    manager: "Sarah Ahmed",   status: "Active" },
  { id: 4, name: "Ranna Southall",      address: "22 The Broadway, Southall, UB1 1LG", manager: "Raj Sharma",   status: "Active" },
  { id: 5, name: "Ranna Tooting",       address: "10 Mitcham Rd, Tooting, SW17 9NA",  manager: "Nina Clarke",   status: "Active" },
]

export default function StoresPage() {
  return (
    <div>
      <PageHeader
        title="Stores"
        description="All restaurant branches in the Ranna group."
      />
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Branch Name</TableHead>
              <TableHead>Address</TableHead>
              <TableHead>Manager</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {BRANCHES.map((branch) => (
              <TableRow key={branch.id}>
                <TableCell className="font-medium">{branch.name}</TableCell>
                <TableCell className="text-muted-foreground text-sm">{branch.address}</TableCell>
                <TableCell>{branch.manager}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="text-emerald-600 border-emerald-200 bg-emerald-50">
                    {branch.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button variant="ghost" size="sm" className="h-8 gap-1.5">
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </Button>
                    <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-muted-foreground" disabled>
                      <Edit2 className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}
