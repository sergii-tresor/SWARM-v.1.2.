
// Remove @db.Text and @db.Date
schema = schema.replace(/@db\.Text/g, '');
schema = schema.replace(/@db\.Date/g, '');

fs.writeFileSync('backend/prisma/schema.prisma', schema);
