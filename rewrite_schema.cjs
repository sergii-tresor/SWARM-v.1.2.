const fs = require('fs');
let schema = fs.readFileSync('backend/prisma/schema.prisma', 'utf8');

// Switch provider
schema = schema.replace('provider = "postgresql"', 'provider = "sqlite"');

// Remove enum definitions completely
schema = schema.replace(/enum Platform\s*{[\s\S]*?}/, '');
schema = schema.replace(/enum LeadStatus\s*{[\s\S]*?}/, '');
schema = schema.replace(/enum PostStatus\s*{[\s\S]*?}/, '');
schema = schema.replace(/enum ActivityType\s*{[\s\S]*?}/, '');

// Replace enum field types
schema = schema.replace(/platform\s+Platform/g, 'platform     String');
schema = schema.replace(/status       LeadStatus @default\(Scraped\)/g, 'status       String @default("Scraped")');
schema = schema.replace(/status      PostStatus @default\(Draft\)/g, 'status      String @default("Draft")');
schema = schema.replace(/type      ActivityType/g, 'type      String');

// Replace String[] fields and Json
schema = schema.replace(/metadata\s+Json\?/g, 'metadata  String?');
schema = schema.replace(/themes\s+Json\?/g, 'themes           String?');
schema = schema.replace(/selectedThemeIds\s+String\[\]/g, 'selectedThemeIds String @default("[]")');
schema = schema.replace(/activeLanguages\s+String\[\]\s+@default\(\["ru"\]\)/g, 'activeLanguages  String @default("[\\"ru\\"]")');
schema = schema.replace(/globalMinusWords\s+String\[\]/g, 'globalMinusWords String @default("[]")');
schema = schema.replace(/platforms\s+String\[\]/g, 'platforms       String @default("[]")');

fs.writeFileSync('backend/prisma/schema.prisma', schema);
