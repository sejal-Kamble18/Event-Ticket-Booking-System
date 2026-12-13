import { PrismaClient, EventStatus, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const administrator = {
  email: 'admin@example.test',
  displayName: 'Development Administrator',
  password: 'ChangeMe-Local-Only-2026',
} as const;

const events = [
  {
    eventCode: 'SEED-CONCERT-01',
    name: 'Seed Concert Example',
    description: 'Development-only sample record for local testing.',
    venue: 'Sample Arena',
    city: 'Mumbai',
    category: 'concert',
    startsAt: new Date('2027-06-12T14:00:00.000Z'),
    ticketPriceInr: 1499,
    ticketCapacity: 120,
    seatsAvailable: 120,
  },
  {
    eventCode: 'SEED-CONF-01',
    name: 'Seed Conference Example',
    description: 'Development-only sample record for local testing.',
    venue: 'Sample Convention Centre',
    city: 'Bengaluru',
    category: 'conference',
    startsAt: new Date('2027-07-20T04:30:00.000Z'),
    ticketPriceInr: 2499,
    ticketCapacity: 80,
    seatsAvailable: 80,
  },
  {
    eventCode: 'SEED-SPORT-01',
    name: 'Seed Sold-out Sports Example',
    description: 'Development-only sold-out sample record.',
    venue: 'Sample Stadium',
    city: 'New Delhi',
    category: 'sports',
    startsAt: new Date('2027-08-05T12:30:00.000Z'),
    ticketPriceInr: 899,
    ticketCapacity: 100,
    seatsAvailable: 0,
  },
  {
    eventCode: 'SEED-THEATRE-01',
    name: 'Seed Past Theatre Example',
    description: 'Development-only historical sample record.',
    venue: 'Sample Theatre',
    city: 'Kolkata',
    category: 'theatre',
    startsAt: new Date('2025-01-15T13:00:00.000Z'),
    ticketPriceInr: 699,
    ticketCapacity: 40,
    seatsAvailable: 40,
  },
] as const;

async function main(): Promise<void> {
  const passwordHash = await bcrypt.hash(administrator.password, 12);
  const admin = await prisma.user.upsert({
    where: { email: administrator.email },
    update: {
      displayName: administrator.displayName,
      passwordHash,
      role: UserRole.ADMIN,
    },
    create: {
      email: administrator.email,
      displayName: administrator.displayName,
      passwordHash,
      role: UserRole.ADMIN,
    },
  });

  for (const event of events) {
    const { ticketCapacity, ...eventData } = event;
    await prisma.event.upsert({
      where: { eventCode: event.eventCode },
      update: {},
      create: {
        ...eventData,
        status: EventStatus.PUBLISHED,
        ownerId: admin.id,
        ticketTypes: {
          create: {
            name: 'General Admission',
            priceInr: event.ticketPriceInr,
            capacity: ticketCapacity,
            seatsAvailable: event.seatsAvailable,
          },
        },
      },
    });
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error: unknown) => {
    await prisma.$disconnect();
    throw error;
  });
