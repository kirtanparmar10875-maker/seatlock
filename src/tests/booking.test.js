const request = require("supertest");
const app = require("../app");
const prisma = require("../config/prisma");
const redisClient = require("../config/redis");
const { createTestUser } = require("./helpers/createTestUser");

afterEach(async () => {
  await prisma.booking.deleteMany();
  await prisma.seat.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
  await redisClient.quit();
});

test("a user can book an available seat", async () => {
  const organizer = await createTestUser("ORGANIZER");
  const attendee = await createTestUser("ATTENDEE");

  const event = await prisma.event.create({
    data: { name: "Concert", venue: "Hall", organizerId: organizer.id, seats: { create: [{ label: "A1" }] } },
    include: { seats: true }
  });

  const res = await request(app)
    .post("/api/bookings")
    .set("Cookie", `token=${attendee.token}`)
    .send({ seatId: event.seats[0].id });

  expect(res.status).toBe(201);
  expect(res.body.data.status).toBe("CONFIRMED");
});

test("booking an already-booked seat returns 409", async () => {
  const organizer = await createTestUser("ORGANIZER");
  const attendee1 = await createTestUser("ATTENDEE");
  const attendee2 = await createTestUser("ATTENDEE");

  const event = await prisma.event.create({
    data: { name: "Concert", venue: "Hall", organizerId: organizer.id, seats: { create: [{ label: "A1" }] } },
    include: { seats: true }
  });

  await request(app).post("/api/bookings").set("Cookie", `token=${attendee1.token}`).send({ seatId: event.seats[0].id });

  const res = await request(app)
    .post("/api/bookings")
    .set("Cookie", `token=${attendee2.token}`)
    .send({ seatId: event.seats[0].id });

  expect(res.status).toBe(409);
});

// THE key test — from Concept 5 above
test("only one of two simultaneous booking requests should succeed", async () => {
  const organizer = await createTestUser("ORGANIZER");
  const attendee1 = await createTestUser("ATTENDEE");
  const attendee2 = await createTestUser("ATTENDEE");

  const event = await prisma.event.create({
    data: { name: "Test Concert", venue: "Test Hall", organizerId: organizer.id, seats: { create: [{ label: "A1" }] } },
    include: { seats: true }
  });

  const seatId = event.seats[0].id;

  const [res1, res2] = await Promise.all([
    request(app).post("/api/bookings").set("Cookie", `token=${attendee1.token}`).send({ seatId }),
    request(app).post("/api/bookings").set("Cookie", `token=${attendee2.token}`).send({ seatId })
  ]);

  const statuses = [res1.status, res2.status].sort();
  expect(statuses).toEqual([201, 409]);

  const bookings = await prisma.booking.findMany({ where: { seatId } });
  expect(bookings.length).toBe(1);
});