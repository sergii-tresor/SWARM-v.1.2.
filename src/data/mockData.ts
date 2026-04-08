import { Lead, Post, Activity } from '../types';
import { subDays, format, addHours, startOfWeek, addDays } from 'date-fns';

const platforms: Lead['platform'][] = ['LinkedIn', 'Threads', 'Facebook', 'X'];
const statuses: Lead['status'][] = ['Scraped', 'Scored', 'Qualified', 'Contacted', 'Replied', 'Converted'];

export const mockLeads: Lead[] = Array.from({ length: 50 }).map((_, i) => {
  const score = Math.floor(Math.random() * 10) + 1;
  const platform = platforms[Math.floor(Math.random() * platforms.length)];
  const status = statuses[Math.floor(Math.random() * statuses.length)];
  
  const names = [
    'Олександр Коваленко', 'Марія Петренко', 'Дмитро Шевченко', 'Анна Бондаренко', 
    'Сергій Ткаченко', 'Олена Кравченко', 'Ігор Олійник', 'Тетяна Мороз',
    'Віталій Лисенко', 'Наталія Савченко', 'Андрій Мельник', 'Юлія Павленко'
  ];
  
  const companies = [
    'Kyiv Development Group', 'Smart Build Solutions', 'Odesa Real Estate', 
    'Lviv IT Cluster', 'Dnipro Tech Hub', 'Modern Architecture UA',
    'Green Energy Ukraine', 'AgroTech Innovations', 'EcoConstruct'
  ];

  const positions = [
    'CEO', 'Head of Sales', 'Marketing Director', 'Product Manager', 
    'Business Development Manager', 'Founder', 'Operations Manager'
  ];

  return {
    id: `lead-${i + 1}`,
    name: names[i % names.length],
    company: companies[i % companies.length],
    position: positions[i % positions.length],
    avatar: `https://i.pravatar.cc/150?u=lead-${i + 1}`,
    platform,
    aiScore: score,
    status,
    lastActivity: format(subDays(new Date(), Math.floor(Math.random() * 7)), 'yyyy-MM-dd HH:mm'),
    email: `contact${i + 1}@${companies[i % companies.length].toLowerCase().replace(/\s/g, '')}.ua`,
    phone: `+380 67 ${Math.floor(1000000 + Math.random() * 9000000)}`,
    location: i % 2 === 0 ? 'Київ, Україна' : 'Львів, Україна',
    aiAnalysis: `Високий потенціал через активне розширення компанії ${companies[i % companies.length]} у сегменті B2B. Профіль відповідає критеріям ідеального клієнта.`,
    history: [
      { id: `h-${i}-1`, action: 'Scraped', note: 'Знайдено через LinkedIn Sales Navigator', createdAt: format(subDays(new Date(), 2), "yyyy-MM-dd'T'HH:mm:ss'Z'") },
      { id: `h-${i}-2`, action: 'Scored', note: 'AI присвоїв бал ' + score, createdAt: format(subDays(new Date(), 1), "yyyy-MM-dd'T'HH:mm:ss'Z'") },
    ]
  };
});

export const mockPosts: Post[] = Array.from({ length: 12 }).map((_, i) => {
  const date = addDays(startOfWeek(new Date()), i % 7);
  return {
    id: `post-${i + 1}`,
    platform: platforms[i % 3],
    content: `Як штучний інтелект трансформує ринок нерухомості в Україні у 2024 році? Читайте наш новий аналіз трендів... #AI #RealEstate #Ukraine`,
    status: i < 5 ? 'Published' : 'Scheduled',
    publishTime: format(addHours(date, 9 + (i % 8)), 'yyyy-MM-dd HH:mm'),
    topic: 'AI in Real Estate',
    audience: 'Developers & Investors',
    tone: 'Professional'
  };
});

export const mockActivities: Activity[] = [
  { id: '1', type: 'lead_scraped', message: 'Знайдено 12 нових лідів у LinkedIn', time: '5 хв тому' },
  { id: '2', type: 'lead_scored', message: 'AI проаналізував профіль Олександра Коваленка (Score: 9.2)', time: '15 хв тому' },
  { id: '3', type: 'status_changed', message: 'Ліда "Smart Build" переведено в стадію Qualified', time: '1 год тому' },
  { id: '4', type: 'post_generated', message: 'Згенеровано 3 нових пости для LinkedIn', time: '3 год тому' },
  { id: '5', type: 'lead_scraped', message: 'Парсинг Threads завершено', time: '5 год тому' },
];

export const chartData = Array.from({ length: 30 }).map((_, i) => ({
  date: format(subDays(new Date(), 29 - i), 'MMM dd'),
  leads: Math.floor(Math.random() * 20) + 5,
  conversion: (Math.random() * 5 + 2).toFixed(1)
}));

export const platformStats = [
  { name: 'LinkedIn', value: 45, color: '#6366f1' },
  { name: 'Threads', value: 25, color: '#a855f7' },
  { name: 'Facebook', value: 20, color: '#3b82f6' },
  { name: 'X', value: 10, color: '#94a3b8' },
];
