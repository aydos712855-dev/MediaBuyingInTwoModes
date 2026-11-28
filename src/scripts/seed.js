require("dotenv").config();
const { connectMongo } = require("../db/mongo");
const { initClickhouse } = require("../db/clickhouse");
const { recordEvent } = require("../services/eventService");
const Advertiser = require("../models/Advertiser");
const Campaign = require("../models/Campaign");
const Placement = require("../models/Placement");

const COUNTRIES = ["RU", "KZ", "UA", "DE", "US"];
const DEVICES = ["desktop", "mobile", "tablet"];
const EVENT_TYPES = ["impression", "impression", "impression", "click", "conversion"];

function rand(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function randNum(min, max) { return +(Math.random() * (max - min) + min).toFixed(4); }

async function main() {
  await connectMongo();
  await initClickhouse();

  // Clear existing
  await Advertiser.deleteMany({});
  await Campaign.deleteMany({});
  await Placement.deleteMany({});

  // Advertisers
  const [adv1, adv2] = await Advertiser.insertMany([
    { name: "Acme Corp",    email: "acme@example.com",    balance: 50000 },
    { name: "Beta Media",   email: "beta@example.com",    balance: 20000 },
  ]);

  // Placements
  const [pl1, pl2, pl3] = await Placement.insertMany([
    { name: "Homepage Banner", publisher: "news.example.com", format: "banner",  size: "728x90",  floorPrice: 0.5 },
    { name: "Article Sidebar", publisher: "blog.example.com", format: "banner",  size: "300x250", floorPrice: 0.3 },
    { name: "Pre-roll Video",  publisher: "video.example.com",format: "video",   size: "1280x720",floorPrice: 2.0 },
  ]);

  // Campaigns
  const [c1, c2] = await Campaign.insertMany([
    {
      name: "Summer Sale 2024", advertiser: adv1._id,
      budget: 10000, bidType: "cpm", bidAmount: 1.5,
      targeting: { countries: ["RU","KZ"], devices: ["mobile","desktop"] },
      status: "active",
    },
    {
      name: "Brand Awareness Q4", advertiser: adv2._id,
      budget: 5000, bidType: "cpc", bidAmount: 0.8,
      targeting: { countries: ["DE","US"], devices: ["desktop"] },
      status: "active",
    },
  ]);

  // Seed ClickHouse events
  const placements = [pl1, pl2, pl3];
  const campaigns  = [c1, c2];

  for (let i = 0; i < 500; i++) {
    const camp = rand(campaigns);
    const pl   = rand(placements);
    const type = rand(EVENT_TYPES);
    await recordEvent({
      eventType:    type,
      campaignId:   camp._id.toString(),
      placementId:  pl._id.toString(),
      advertiserId: camp.advertiser.toString(),
      cost:    type === "impression" ? randNum(0.0005, 0.002) : type === "click" ? randNum(0.1, 1.0) : randNum(1, 5),
      revenue: 0,
      country: rand(COUNTRIES),
      device:  rand(DEVICES),
    });
  }

  console.log("Seed complete: 2 advertisers, 3 placements, 2 campaigns, 500 events");
  process.exit(0);
}

main().catch((e) => { console.error(e); process.exit(1); });
