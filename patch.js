const fs = require('fs');

const files = [
  'app/(app)/business/lease-property/page.tsx',
  'app/(app)/business/banking-epos/page.tsx',
  'app/(app)/business/third-party/page.tsx',
  'app/(app)/business/utilities/page.tsx',
  'app/(app)/business/licensing/page.tsx',
  'app/(app)/business/suppliers/page.tsx',
  'app/(app)/business/vehicles/page.tsx',
  'app/(app)/business/maintenance/page.tsx'
];

for (let file of files) {
  let content = fs.readFileSync(file, 'utf8');
  
  if (!content.includes('useBranch')) {
    content = content.replace('import { useAuth } from "@/hooks/useAuth"', 'import { useAuth } from "@/hooks/useAuth"\nimport { useBranch } from "@/hooks/useBranch"');
    content = content.replace('const { user } = useAuth()', 'const { user } = useAuth()\n  const { branches } = useBranch()');
  }

  // Replace the 3 static lines with the dynamic map
  const regex = /<SelectItem value="london">London<\/SelectItem>\s*<SelectItem value="manchester">Manchester<\/SelectItem>\s*<SelectItem value="birmingham">Birmingham<\/SelectItem>/g;
  
  const replacement = `{branches.map(b => (\n                          <SelectItem key={b.name} value={b.name} className="capitalize">{b.name}</SelectItem>\n                        ))}`;

  content = content.replace(regex, replacement);
  fs.writeFileSync(file, content);
}

console.log("Done");
