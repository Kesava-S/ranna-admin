const fs = require('fs');
const content = fs.readFileSync('supabase/09_compliance.sql', 'utf8');
fs.appendFileSync('supabase/schema.sql', '\n' + content);
console.log('Appended successfully');
