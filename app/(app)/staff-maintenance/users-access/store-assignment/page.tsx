import { PageHeader } from "@/components/shared/PageHeader"
import { Card } from "@/components/ui/card"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"

const BRANCHES = ["Ranna Wembley", "Ranna Harrow", "Ranna Edgware", "Ranna Southall", "Ranna Tooting"]

const STAFF = [
  { id: 1, name: "Aisha Patel",     role: "Manager", branch: "Ranna Wembley"  },
  { id: 2, name: "James Okonkwo",   role: "Manager", branch: "Ranna Harrow"   },
  { id: 3, name: "Sarah Ahmed",     role: "Manager", branch: "Ranna Edgware"  },
  { id: 4, name: "Raj Sharma",      role: "Manager", branch: "Ranna Southall" },
  { id: 5, name: "Nina Clarke",     role: "Manager", branch: "Ranna Tooting"  },
  { id: 6, name: "Tom Nguyen",      role: "Staff",   branch: "Ranna Wembley"  },
  { id: 7, name: "Fatima Hassan",   role: "Staff",   branch: "Ranna Wembley"  },
  { id: 8, name: "Carlos Mendez",   role: "Staff",   branch: "Ranna Harrow"   },
  { id: 9, name: "Priya Singh",     role: "Staff",   branch: "Ranna Edgware"  },
  { id: 10, name: "David Osei",     role: "Staff",   branch: "Ranna Southall" },
]

export default function StoreAssignmentPage() {
  return (
    <div>
      <PageHeader
        title="Store Assignment"
        description="View and reassign staff between branches."
      />
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Staff Name</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Current Branch</TableHead>
              <TableHead>Reassign To</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {STAFF.map((member) => (
              <TableRow key={member.id}>
                <TableCell className="font-medium">{member.name}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{member.role}</TableCell>
                <TableCell>{member.branch}</TableCell>
                <TableCell>
                  <Select defaultValue={member.branch}>
                    <SelectTrigger className="w-44 h-8 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {BRANCHES.map((b) => (
                        <SelectItem key={b} value={b}>{b}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}
