import { randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import {
  BookingStatus,
  EventStatus,
  PaymentStatus,
  Prisma,
  PrismaClient,
  UserRole,
} from '@prisma/client';

type UserRow = {
  id: string;
  email: string;
  passwordHash: string;
  displayName: string;
  role: UserRole;
  emailNotifications: boolean;
  eventRecommendations: boolean;
  smsNotifications: boolean;
  createdAt: Date;
  updatedAt: Date;
};

type EventRow = {
  id: string;
  eventCode: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  venue: string;
  city: string;
  category: string;
  startsAt: Date;
  ticketPriceInr: Prisma.Decimal;
  seatsAvailable: number;
  status: EventStatus;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
};

type TicketTypeRow = {
  id: string;
  eventId: string;
  name: string;
  description: string | null;
  priceInr: Prisma.Decimal;
  capacity: number;
  seatsAvailable: number;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
};

type BookingRow = {
  id: string;
  userId: string;
  eventId: string;
  ticketTypeId: string | null;
  tickets: number;
  ticketPriceInr: Prisma.Decimal;
  totalPriceInr: Prisma.Decimal;
  status: BookingStatus;
  createdAt: Date;
  cancelledAt: Date | null;
};

type PaymentRow = {
  id: string;
  bookingId: string;
  gatewayOrderId: string | null;
  gatewayPaymentId: string | null;
  amountInr: Prisma.Decimal;
  status: PaymentStatus;
  createdAt: Date;
  updatedAt: Date;
};

function pickFields<T extends Record<string, unknown>>(
  row: T,
  select?: Record<string, unknown>,
): Record<string, unknown> {
  if (!select) return { ...row };
  const result: Record<string, unknown> = {};
  for (const [key, enabled] of Object.entries(select)) {
    if (enabled) result[key] = row[key];
  }
  return result;
}

function createInMemoryPrismaClient(): PrismaClient {
  const now = new Date();
  const adminId = 'seed-admin-1';
  const adminPasswordHash = bcrypt.hashSync('ChangeMe-Local-Only-2026', 10);

  const users: UserRow[] = [
    {
      id: adminId,
      email: 'admin@example.test',
      passwordHash: adminPasswordHash,
      displayName: 'Development Administrator',
      role: UserRole.ADMIN,
      emailNotifications: true,
      eventRecommendations: true,
      smsNotifications: false,
      createdAt: now,
      updatedAt: now,
    },
  ];

  const events: EventRow[] = [
    {
      id: 'seed-evt-concert-1',
      eventCode: 'SEED-CONCERT-01',
      name: 'Seed Concert Example',
      description: 'Development-only sample record for local testing.',
      imageUrl: null,
      venue: 'Sample Arena',
      city: 'Mumbai',
      category: 'concert',
      startsAt: new Date('2027-06-12T14:00:00.000Z'),
      ticketPriceInr: new Prisma.Decimal(1499),
      seatsAvailable: 120,
      status: EventStatus.PUBLISHED,
      ownerId: adminId,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'seed-evt-conf-1',
      eventCode: 'SEED-CONF-01',
      name: 'Seed Conference Example',
      description: 'Development-only sample record for local testing.',
      imageUrl: null,
      venue: 'Sample Convention Centre',
      city: 'Bengaluru',
      category: 'conference',
      startsAt: new Date('2027-07-20T04:30:00.000Z'),
      ticketPriceInr: new Prisma.Decimal(2499),
      seatsAvailable: 80,
      status: EventStatus.PUBLISHED,
      ownerId: adminId,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'seed-evt-sport-1',
      eventCode: 'SEED-SPORT-01',
      name: 'Seed Sold-out Sports Example',
      description: 'Development-only sold-out sample record.',
      imageUrl: null,
      venue: 'Sample Stadium',
      city: 'New Delhi',
      category: 'sports',
      startsAt: new Date('2027-08-05T12:30:00.000Z'),
      ticketPriceInr: new Prisma.Decimal(899),
      seatsAvailable: 0,
      status: EventStatus.PUBLISHED,
      ownerId: adminId,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'seed-evt-theatre-1',
      eventCode: 'SEED-THEATRE-01',
      name: 'Seed Past Theatre Example',
      description: 'Development-only historical sample record.',
      imageUrl: null,
      venue: 'Sample Theatre',
      city: 'Kolkata',
      category: 'theatre',
      startsAt: new Date('2025-01-15T13:00:00.000Z'),
      ticketPriceInr: new Prisma.Decimal(699),
      seatsAvailable: 40,
      status: EventStatus.PUBLISHED,
      ownerId: adminId,
      createdAt: now,
      updatedAt: now,
    },
  ];

  const ticketTypes: TicketTypeRow[] = events.map((evt, index) => ({
    id: `seed-tt-${index + 1}`,
    eventId: evt.id,
    name: 'General Admission',
    description: null,
    priceInr: evt.ticketPriceInr,
    capacity: evt.seatsAvailable === 0 ? 100 : evt.seatsAvailable,
    seatsAvailable: evt.seatsAvailable,
    sortOrder: 0,
    createdAt: now,
    updatedAt: now,
  }));

  const bookings: BookingRow[] = [];
  const payments: PaymentRow[] = [];

  function matchStringFilter(value: string, filter: unknown): boolean {
    if (typeof filter === 'string') return value === filter;
    if (typeof filter !== 'object' || filter === null) return true;
    const f = filter as { equals?: string; contains?: string; mode?: string };
    const insensitive = f.mode === 'insensitive';
    const haystack = insensitive ? value.toLowerCase() : value;
    if (f.equals !== undefined) {
      const needle = insensitive ? f.equals.toLowerCase() : f.equals;
      return haystack === needle;
    }
    if (f.contains !== undefined) {
      const needle = insensitive ? f.contains.toLowerCase() : f.contains;
      return haystack.includes(needle);
    }
    return true;
  }

  function matchEvent(evt: EventRow, where?: Record<string, unknown>): boolean {
    if (!where) return true;
    if (where.id !== undefined && evt.id !== where.id) return false;
    if (where.ownerId !== undefined && evt.ownerId !== where.ownerId) return false;
    if (where.status !== undefined && evt.status !== where.status) return false;
    if (where.category !== undefined && !matchStringFilter(evt.category, where.category)) return false;
    if (where.venue !== undefined && !matchStringFilter(evt.venue, where.venue)) return false;
    if (where.city !== undefined && !matchStringFilter(evt.city, where.city)) return false;
    if (where.startsAt && typeof where.startsAt === 'object') {
      const range = where.startsAt as { gte?: Date; lte?: Date };
      if (range.gte && evt.startsAt < range.gte) return false;
      if (range.lte && evt.startsAt > range.lte) return false;
    }
    if (where.ticketPriceInr && typeof where.ticketPriceInr === 'object') {
      const range = where.ticketPriceInr as { gte?: number; lte?: number };
      const price = Number(evt.ticketPriceInr);
      if (range.gte !== undefined && price < range.gte) return false;
      if (range.lte !== undefined && price > range.lte) return false;
    }
    if (Array.isArray(where.OR)) {
      const matched = where.OR.some((clause) => {
        if (typeof clause !== 'object' || clause === null) return false;
        const c = clause as Record<string, unknown>;
        if (c.name !== undefined && matchStringFilter(evt.name, c.name)) return true;
        if (c.venue !== undefined && matchStringFilter(evt.venue, c.venue)) return true;
        if (c.city !== undefined && matchStringFilter(evt.city, c.city)) return true;
        if (c.category !== undefined && matchStringFilter(evt.category, c.category)) return true;
        return false;
      });
      if (!matched) return false;
    }
    return true;
  }

  function hydrateEvent(
    evt: EventRow,
    include?: Record<string, unknown>,
    select?: Record<string, unknown>,
  ): Record<string, unknown> {
    if (select) return pickFields(evt, select);
    const out: Record<string, unknown> = { ...evt };
    if (include?.ticketTypes) {
      out.ticketTypes = ticketTypes
        .filter((tt) => tt.eventId === evt.id)
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((tt) => ({ ...tt }));
    }
    if (include?.bookings) {
      const bSelect = (include.bookings as { select?: Record<string, unknown> }).select;
      out.bookings = bookings
        .filter((b) => b.eventId === evt.id)
        .map((b) => pickFields(b, bSelect));
    }
    if (include?.owner) {
      const owner = users.find((u) => u.id === evt.ownerId);
      const oSelect = (include.owner as { select?: Record<string, unknown> }).select;
      out.owner = owner ? pickFields(owner, oSelect) : null;
    }
    return out;
  }

  function hydrateBooking(
    booking: BookingRow,
    include?: Record<string, unknown>,
    select?: Record<string, unknown>,
  ): Record<string, unknown> {
    if (select) return pickFields(booking, select);
    const out: Record<string, unknown> = { ...booking };
    if (include?.event) {
      const evt = events.find((e) => e.id === booking.eventId);
      const eSelect = (include.event as { select?: Record<string, unknown> }).select;
      out.event = evt ? (eSelect ? pickFields(evt, eSelect) : { ...evt }) : null;
    }
    if (include?.ticketType) {
      const tt = booking.ticketTypeId
        ? ticketTypes.find((t) => t.id === booking.ticketTypeId) ?? null
        : null;
      out.ticketType = tt ? { ...tt } : null;
    }
    if (include?.user) {
      const usr = users.find((u) => u.id === booking.userId);
      const uSelect = (include.user as { select?: Record<string, unknown> }).select;
      out.user = usr ? pickFields(usr, uSelect) : null;
    }
    if (include?.payments) {
      const pInclude = include.payments as { orderBy?: unknown; take?: number };
      let list = payments
        .filter((p) => p.bookingId === booking.id)
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .map((p) => ({ ...p }));
      if (pInclude.take !== undefined) list = list.slice(0, pInclude.take);
      out.payments = list;
    }
    return out;
  }

  const client = {
    user: {
      findUnique: async (args: { where: { id?: string; email?: string }; select?: Record<string, unknown> }) => {
        const found = users.find((u) =>
          args.where.id !== undefined ? u.id === args.where.id : u.email === args.where.email,
        );
        return found ? pickFields(found, args.select) : null;
      },
      create: async (args: { data: Partial<UserRow> & { email: string; displayName: string; passwordHash: string }; select?: Record<string, unknown> }) => {
        if (users.some((u) => u.email === args.data.email)) {
          throw new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
            code: 'P2002',
            clientVersion: '6.19.1',
            meta: { target: ['email'] },
          });
        }
        const ts = new Date();
        const created: UserRow = {
          id: randomUUID(),
          email: args.data.email,
          passwordHash: args.data.passwordHash,
          displayName: args.data.displayName,
          role: args.data.role ?? UserRole.CUSTOMER,
          emailNotifications: args.data.emailNotifications ?? true,
          eventRecommendations: args.data.eventRecommendations ?? true,
          smsNotifications: args.data.smsNotifications ?? false,
          createdAt: ts,
          updatedAt: ts,
        };
        users.push(created);
        return pickFields(created, args.select);
      },
      update: async (args: { where: { id: string }; data: Partial<UserRow>; select?: Record<string, unknown> }) => {
        const idx = users.findIndex((u) => u.id === args.where.id);
        if (idx === -1) throw new Error('User not found');
        const current = users[idx]!;
        const updated: UserRow = { ...current, ...args.data, updatedAt: new Date() };
        users[idx] = updated;
        return pickFields(updated, args.select);
      },
      count: async () => users.length,
      findMany: async (args?: { select?: Record<string, unknown>; orderBy?: { createdAt?: 'asc' | 'desc' } }) => {
        const sorted = [...users].sort((a, b) =>
          args?.orderBy?.createdAt === 'desc'
            ? b.createdAt.getTime() - a.createdAt.getTime()
            : a.createdAt.getTime() - b.createdAt.getTime(),
        );
        return sorted.map((u) => pickFields(u, args?.select));
      },
    },

    event: {
      findMany: async (args?: {
        where?: Record<string, unknown>;
        orderBy?: Array<Record<string, unknown>> | Record<string, unknown>;
        skip?: number;
        take?: number;
        include?: Record<string, unknown>;
      }) => {
        let list = events.filter((e) => matchEvent(e, args?.where));
        const orderList = Array.isArray(args?.orderBy)
          ? args.orderBy
          : args?.orderBy
            ? [args.orderBy]
            : [{ startsAt: 'asc' }];
        list = [...list].sort((a, b) => {
          for (const rule of orderList) {
            if (rule.ticketPriceInr === 'asc') {
              const diff = Number(a.ticketPriceInr) - Number(b.ticketPriceInr);
              if (diff !== 0) return diff;
            } else if (rule.ticketPriceInr === 'desc') {
              const diff = Number(b.ticketPriceInr) - Number(a.ticketPriceInr);
              if (diff !== 0) return diff;
            } else if (rule.bookings) {
              const countA = bookings.filter((bk) => bk.eventId === a.id).length;
              const countB = bookings.filter((bk) => bk.eventId === b.id).length;
              if (countA !== countB) return countB - countA;
            } else if (rule.startsAt === 'asc') {
              const diff = a.startsAt.getTime() - b.startsAt.getTime();
              if (diff !== 0) return diff;
            }
          }
          return 0;
        });
        const start = args?.skip ?? 0;
        const end = args?.take !== undefined ? start + args.take : undefined;
        return list.slice(start, end).map((e) => hydrateEvent(e, args?.include));
      },
      count: async (args?: { where?: Record<string, unknown> }) =>
        events.filter((e) => matchEvent(e, args?.where)).length,
      findFirst: async (args: {
        where?: Record<string, unknown>;
        select?: Record<string, unknown>;
        include?: Record<string, unknown>;
      }) => {
        const found = events.find((e) => matchEvent(e, args.where));
        return found ? hydrateEvent(found, args.include, args.select) : null;
      },
      findUnique: async (args: { where: { id: string }; include?: Record<string, unknown> }) => {
        const found = events.find((e) => e.id === args.where.id);
        return found ? hydrateEvent(found, args.include) : null;
      },
      findUniqueOrThrow: async (args: { where: { id: string }; include?: Record<string, unknown> }) => {
        const found = events.find((e) => e.id === args.where.id);
        if (!found) throw new Error('Event not found');
        return hydrateEvent(found, args.include);
      },
      create: async (args: { data: Record<string, unknown> }) => {
        if (events.some((e) => e.eventCode === args.data.eventCode)) {
          throw new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
            code: 'P2002',
            clientVersion: '6.19.1',
            meta: { target: ['eventCode'] },
          });
        }
        const ts = new Date();
        const created: EventRow = {
          id: randomUUID(),
          eventCode: String(args.data.eventCode),
          name: String(args.data.name),
          description: (args.data.description as string | undefined) ?? null,
          imageUrl: (args.data.imageUrl as string | undefined) ?? null,
          venue: String(args.data.venue),
          city: String(args.data.city),
          category: String(args.data.category),
          startsAt: new Date(args.data.startsAt as Date | string),
          ticketPriceInr: new Prisma.Decimal(args.data.ticketPriceInr as Prisma.Decimal.Value),
          seatsAvailable: Number(args.data.seatsAvailable),
          status: (args.data.status as EventStatus | undefined) ?? EventStatus.PUBLISHED,
          ownerId: String(args.data.ownerId),
          createdAt: ts,
          updatedAt: ts,
        };
        events.push(created);
        return { ...created };
      },
      update: async (args: {
        where: { id: string };
        data: Record<string, unknown>;
        include?: Record<string, unknown>;
      }) => {
        const idx = events.findIndex((e) => e.id === args.where.id);
        if (idx === -1) throw new Error('Event not found');
        const current = events[idx]!;
        if (
          args.data.eventCode !== undefined &&
          events.some((e) => e.id !== current.id && e.eventCode === String(args.data.eventCode))
        ) {
          throw new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
            code: 'P2002',
            clientVersion: '6.19.1',
            meta: { target: ['eventCode'] },
          });
        }
        const nextSeats =
          typeof args.data.seatsAvailable === 'object' &&
          args.data.seatsAvailable !== null &&
          'increment' in args.data.seatsAvailable
            ? current.seatsAvailable + Number((args.data.seatsAvailable as { increment: number }).increment)
            : args.data.seatsAvailable !== undefined
              ? Number(args.data.seatsAvailable)
              : current.seatsAvailable;
        const updated: EventRow = {
          ...current,
          ...(args.data.eventCode !== undefined ? { eventCode: String(args.data.eventCode) } : {}),
          ...(args.data.name !== undefined ? { name: String(args.data.name) } : {}),
          ...(args.data.description !== undefined ? { description: args.data.description as string | null } : {}),
          ...(args.data.imageUrl !== undefined ? { imageUrl: args.data.imageUrl as string | null } : {}),
          ...(args.data.venue !== undefined ? { venue: String(args.data.venue) } : {}),
          ...(args.data.city !== undefined ? { city: String(args.data.city) } : {}),
          ...(args.data.category !== undefined ? { category: String(args.data.category) } : {}),
          ...(args.data.startsAt !== undefined ? { startsAt: new Date(args.data.startsAt as Date | string) } : {}),
          ...(args.data.ticketPriceInr !== undefined
            ? { ticketPriceInr: new Prisma.Decimal(args.data.ticketPriceInr as Prisma.Decimal.Value) }
            : {}),
          ...(args.data.status !== undefined ? { status: args.data.status as EventStatus } : {}),
          seatsAvailable: nextSeats,
          updatedAt: new Date(),
        };
        events[idx] = updated;
        return hydrateEvent(updated, args.include);
      },
      updateMany: async (args: {
        where: { id: string; seatsAvailable?: { gte: number } };
        data: { seatsAvailable?: { decrement: number } };
      }) => {
        let count = 0;
        for (let i = 0; i < events.length; i++) {
          const evt = events[i]!;
          if (evt.id !== args.where.id) continue;
          if (args.where.seatsAvailable?.gte !== undefined && evt.seatsAvailable < args.where.seatsAvailable.gte) {
            continue;
          }
          if (args.data.seatsAvailable?.decrement !== undefined) {
            events[i] = {
              ...evt,
              seatsAvailable: evt.seatsAvailable - args.data.seatsAvailable.decrement,
              updatedAt: new Date(),
            };
          }
          count++;
        }
        return { count };
      },
      delete: async (args: { where: { id: string } }) => {
        if (bookings.some((b) => b.eventId === args.where.id)) {
          throw new Prisma.PrismaClientKnownRequestError('Foreign key constraint failed', {
            code: 'P2003',
            clientVersion: '6.19.1',
          });
        }
        const idx = events.findIndex((e) => e.id === args.where.id);
        if (idx === -1) throw new Error('Event not found');
        const [removed] = events.splice(idx, 1);
        for (let i = ticketTypes.length - 1; i >= 0; i--) {
          if (ticketTypes[i]!.eventId === args.where.id) ticketTypes.splice(i, 1);
        }
        return removed;
      },
    },

    ticketType: {
      findMany: async (args: { where: { eventId: string }; orderBy?: { sortOrder?: 'asc' | 'desc' } }) =>
        ticketTypes
          .filter((tt) => tt.eventId === args.where.eventId)
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map((tt) => ({ ...tt })),
      findFirst: async (args: { where: { id: string; eventId: string } }) => {
        const found = ticketTypes.find((tt) => tt.id === args.where.id && tt.eventId === args.where.eventId);
        return found ? { ...found } : null;
      },
      count: async (args: { where: { eventId: string } }) =>
        ticketTypes.filter((tt) => tt.eventId === args.where.eventId).length,
      deleteMany: async (args: { where: { eventId: string } }) => {
        let count = 0;
        for (let i = ticketTypes.length - 1; i >= 0; i--) {
          if (ticketTypes[i]!.eventId === args.where.eventId) {
            ticketTypes.splice(i, 1);
            count++;
          }
        }
        return { count };
      },
      createMany: async (args: { data: Array<Record<string, unknown>> }) => {
        const seen = new Set<string>();
        for (const item of args.data) {
          const key = `${String(item.eventId)}::${String(item.name)}`;
          if (seen.has(key) || ticketTypes.some((tt) => tt.eventId === item.eventId && tt.name === item.name)) {
            throw new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
              code: 'P2002',
              clientVersion: '6.19.1',
              meta: { target: ['eventId', 'name'] },
            });
          }
          seen.add(key);
        }
        const ts = new Date();
        for (const item of args.data) {
          ticketTypes.push({
            id: randomUUID(),
            eventId: String(item.eventId),
            name: String(item.name),
            description: (item.description as string | undefined) ?? null,
            priceInr: new Prisma.Decimal(item.priceInr as Prisma.Decimal.Value),
            capacity: Number(item.capacity),
            seatsAvailable: Number(item.seatsAvailable),
            sortOrder: Number(item.sortOrder ?? 0),
            createdAt: ts,
            updatedAt: ts,
          });
        }
        return { count: args.data.length };
      },
      updateMany: async (args: {
        where: { id: string; seatsAvailable?: { gte: number } };
        data: { seatsAvailable?: { decrement: number } };
      }) => {
        let count = 0;
        for (let i = 0; i < ticketTypes.length; i++) {
          const tt = ticketTypes[i]!;
          if (tt.id !== args.where.id) continue;
          if (args.where.seatsAvailable?.gte !== undefined && tt.seatsAvailable < args.where.seatsAvailable.gte) {
            continue;
          }
          if (args.data.seatsAvailable?.decrement !== undefined) {
            ticketTypes[i] = {
              ...tt,
              seatsAvailable: tt.seatsAvailable - args.data.seatsAvailable.decrement,
              updatedAt: new Date(),
            };
          }
          count++;
        }
        return { count };
      },
      update: async (args: {
        where: { id: string };
        data: {
          seatsAvailable?: { increment: number } | number;
          capacity?: { increment: number } | number;
        };
      }) => {
        const idx = ticketTypes.findIndex((tt) => tt.id === args.where.id);
        if (idx === -1) throw new Error('TicketType not found');
        const current = ticketTypes[idx]!;
        const nextSeats =
          typeof args.data.seatsAvailable === 'object' &&
          args.data.seatsAvailable !== null &&
          'increment' in args.data.seatsAvailable
            ? current.seatsAvailable + args.data.seatsAvailable.increment
            : typeof args.data.seatsAvailable === 'number'
              ? args.data.seatsAvailable
              : current.seatsAvailable;
        const nextCapacity =
          typeof args.data.capacity === 'object' &&
          args.data.capacity !== null &&
          'increment' in args.data.capacity
            ? current.capacity + args.data.capacity.increment
            : typeof args.data.capacity === 'number'
              ? args.data.capacity
              : current.capacity;
        const updated: TicketTypeRow = {
          ...current,
          capacity: nextCapacity,
          seatsAvailable: nextSeats,
          updatedAt: new Date(),
        };
        ticketTypes[idx] = updated;
        return { ...updated };
      },
    },

    booking: {
      create: async (args: { data: Record<string, unknown>; include?: Record<string, unknown> }) => {
        const created: BookingRow = {
          id: randomUUID(),
          userId: String(args.data.userId),
          eventId: String(args.data.eventId),
          ticketTypeId: (args.data.ticketTypeId as string | undefined) ?? null,
          tickets: Number(args.data.tickets),
          ticketPriceInr: new Prisma.Decimal(args.data.ticketPriceInr as Prisma.Decimal.Value),
          totalPriceInr: new Prisma.Decimal(args.data.totalPriceInr as Prisma.Decimal.Value),
          status: BookingStatus.CONFIRMED,
          createdAt: new Date(),
          cancelledAt: null,
        };
        bookings.push(created);
        return hydrateBooking(created, args.include);
      },
      findMany: async (args?: {
        where?: { userId?: string; eventId?: string; event?: { ownerId?: string } };
        include?: Record<string, unknown>;
        select?: Record<string, unknown>;
        orderBy?: { createdAt?: 'asc' | 'desc' };
      }) => {
        const list = bookings
          .filter((b) => {
            if (args?.where?.userId && b.userId !== args.where.userId) return false;
            if (args?.where?.eventId && b.eventId !== args.where.eventId) return false;
            if (args?.where?.event?.ownerId) {
              const evt = events.find((e) => e.id === b.eventId);
              if (!evt || evt.ownerId !== args.where.event.ownerId) return false;
            }
            return true;
          })
          .sort((a, b) =>
            args?.orderBy?.createdAt === 'asc'
              ? a.createdAt.getTime() - b.createdAt.getTime()
              : b.createdAt.getTime() - a.createdAt.getTime(),
          );
        return list.map((b) => hydrateBooking(b, args?.include, args?.select));
      },
      findUnique: async (args: { where: { id: string }; include?: Record<string, unknown> }) => {
        const found = bookings.find((b) => b.id === args.where.id);
        return found ? hydrateBooking(found, args.include) : null;
      },
      findUniqueOrThrow: async (args: { where: { id: string }; include?: Record<string, unknown> }) => {
        const found = bookings.find((b) => b.id === args.where.id);
        if (!found) throw new Error('Booking not found');
        return hydrateBooking(found, args.include);
      },
      count: async (args?: { where?: { eventId?: string; status?: BookingStatus } }) =>
        bookings.filter((b) => {
          if (args?.where?.eventId && b.eventId !== args.where.eventId) return false;
          if (args?.where?.status && b.status !== args.where.status) return false;
          return true;
        }).length,
      updateMany: async (args: {
        where: { id: string; status?: BookingStatus };
        data: { status: BookingStatus; cancelledAt?: Date };
      }) => {
        let count = 0;
        for (let i = 0; i < bookings.length; i++) {
          const bk = bookings[i]!;
          if (bk.id !== args.where.id) continue;
          if (args.where.status && bk.status !== args.where.status) continue;
          bookings[i] = {
            ...bk,
            status: args.data.status,
            cancelledAt: args.data.cancelledAt ?? bk.cancelledAt,
          };
          count++;
        }
        return { count };
      },
    },

    payment: {
      findFirst: async (args: {
        where: { bookingId: string; status: PaymentStatus };
        select?: Record<string, unknown>;
      }) => {
        const found = payments.find(
          (p) => p.bookingId === args.where.bookingId && p.status === args.where.status,
        );
        return found ? pickFields(found, args.select) : null;
      },
      findUnique: async (args: {
        where: { gatewayOrderId: string };
        include?: { booking?: boolean };
      }) => {
        const found = payments.find((p) => p.gatewayOrderId === args.where.gatewayOrderId);
        if (!found) return null;
        const out: Record<string, unknown> = { ...found };
        if (args.include?.booking) {
          out.booking = bookings.find((b) => b.id === found.bookingId) ?? null;
        }
        return out;
      },
      findMany: async (args?: {
        select?: Record<string, unknown>;
        include?: { booking?: { include?: Record<string, unknown> } };
        orderBy?: { createdAt?: 'asc' | 'desc' };
      }) => {
        const list = [...payments].sort((a, b) =>
          args?.orderBy?.createdAt === 'desc'
            ? b.createdAt.getTime() - a.createdAt.getTime()
            : a.createdAt.getTime() - b.createdAt.getTime(),
        );
        return list.map((p) => {
          if (args?.select) return pickFields(p, args.select);
          const out: Record<string, unknown> = { ...p };
          if (args?.include?.booking) {
            const bk = bookings.find((b) => b.id === p.bookingId);
            out.booking = bk ? hydrateBooking(bk, args.include.booking.include) : null;
          }
          return out;
        });
      },
      create: async (args: { data: { bookingId: string; gatewayOrderId?: string; amountInr: Prisma.Decimal } }) => {
        const ts = new Date();
        const created: PaymentRow = {
          id: randomUUID(),
          bookingId: args.data.bookingId,
          gatewayOrderId: args.data.gatewayOrderId ?? null,
          gatewayPaymentId: null,
          amountInr: new Prisma.Decimal(args.data.amountInr),
          status: PaymentStatus.PENDING,
          createdAt: ts,
          updatedAt: ts,
        };
        payments.push(created);
        return { ...created };
      },
      update: async (args: { where: { id: string }; data: Partial<PaymentRow> }) => {
        const idx = payments.findIndex((p) => p.id === args.where.id);
        if (idx === -1) throw new Error('Payment not found');
        const updated: PaymentRow = { ...payments[idx]!, ...args.data, updatedAt: new Date() };
        payments[idx] = updated;
        return { ...updated };
      },
      updateMany: async (args: {
        where: { gatewayOrderId?: string; gatewayPaymentId?: null; status?: PaymentStatus };
        data: Partial<PaymentRow>;
      }) => {
        let count = 0;
        for (let i = 0; i < payments.length; i++) {
          const p = payments[i]!;
          if (args.where.gatewayOrderId !== undefined && p.gatewayOrderId !== args.where.gatewayOrderId) continue;
          if (args.where.gatewayPaymentId === null && p.gatewayPaymentId !== null) continue;
          if (args.where.status !== undefined && p.status !== args.where.status) continue;
          payments[i] = { ...p, ...args.data, updatedAt: new Date() };
          count++;
        }
        return { count };
      },
    },

    $transaction: async <T>(
      arg: Array<Promise<unknown>> | ((tx: PrismaClient) => Promise<T>),
    ): Promise<unknown> => {
      if (Array.isArray(arg)) return Promise.all(arg);
      return arg(client as unknown as PrismaClient);
    },
  };

  return client as unknown as PrismaClient;
}

function initPrisma(): PrismaClient {
  if (!process.env.DATABASE_URL) {
    console.warn('[AI Studio] DATABASE_URL is not set — using in-memory Prisma fallback for preview');
    return createInMemoryPrismaClient();
  }
  try {
    return new PrismaClient();
  } catch {
    console.warn('[AI Studio] Database client failed to initialize — using in-memory Prisma fallback for preview');
    return createInMemoryPrismaClient();
  }
}

export async function resolveRuntimePrisma(): Promise<PrismaClient> {
  if (!process.env.DATABASE_URL) {
    console.warn('[AI Studio] DATABASE_URL is not set — using in-memory Prisma fallback for preview');
    return createInMemoryPrismaClient();
  }
  const client = new PrismaClient();
  try {
    await Promise.race([
      client.$queryRaw`SELECT 1`,
      new Promise((_, reject) => setTimeout(() => reject(new Error('Database connection timeout')), 2000)),
    ]);
    return client;
  } catch {
    await client.$disconnect().catch(() => undefined);
    console.warn('[AI Studio] PostgreSQL unreachable in sandbox — using in-memory Prisma fallback for preview');
    return createInMemoryPrismaClient();
  }
}

export { createInMemoryPrismaClient };
export const prisma: PrismaClient = initPrisma();
