// server.ts
import express from "express";
import dotenv from "dotenv";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import WebSocket from "ws";
import * as Astronomy2 from "astronomy-engine";

// src/utils/panchangaEngine.ts
import * as Astronomy from "astronomy-engine";

// src/utils/allIndiaLocationsData.ts
var ALL_INDIA_LOCATIONS = [
  // --- KARNATAKA (All 31 Districts, Taluks, Towns & Sacred Villages) ---
  { name: "Bengaluru Urban", district: "Bengaluru Urban", state: "Karnataka", country: "India", lat: 12.9716, lng: 77.5946, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Bengaluru Rural", district: "Bengaluru Rural", state: "Karnataka", country: "India", lat: 13.2385, lng: 77.7121, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "district" },
  { name: "Mysuru (Mysore)", district: "Mysuru", state: "Karnataka", country: "India", lat: 12.2958, lng: 76.6394, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Nanjangud (Dakshina Kashi)", district: "Mysuru", state: "Karnataka", country: "India", lat: 12.1189, lng: 76.6811, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Udupi (Sri Krishna Matha)", district: "Udupi", state: "Karnataka", country: "India", lat: 13.3409, lng: 74.7421, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Kollur (Mookambika Temple)", district: "Udupi", state: "Karnataka", country: "India", lat: 13.8654, lng: 74.8142, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Kundapura", district: "Udupi", state: "Karnataka", country: "India", lat: 13.6264, lng: 74.6917, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Karkala (Gommateshwara)", district: "Udupi", state: "Karnataka", country: "India", lat: 13.2144, lng: 74.9961, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Brahmavara", district: "Udupi", state: "Karnataka", country: "India", lat: 13.4326, lng: 74.7495, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "village" },
  { name: "Barkur (Historic Capital)", district: "Udupi", state: "Karnataka", country: "India", lat: 13.4735, lng: 74.7485, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "village" },
  { name: "Saligrama (Guru Narasimha)", district: "Udupi", state: "Karnataka", country: "India", lat: 13.5186, lng: 74.7176, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "village" },
  { name: "Malpe (St. Marys Island)", district: "Udupi", state: "Karnataka", country: "India", lat: 13.3533, lng: 74.7042, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Kaup (Kapu Beach & Light House)", district: "Udupi", state: "Karnataka", country: "India", lat: 13.2267, lng: 74.7426, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Byndoor (Someshwara Temple)", district: "Udupi", state: "Karnataka", country: "India", lat: 13.8744, lng: 74.6293, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Mangaluru (Dakshina Kannada)", district: "Dakshina Kannada", state: "Karnataka", country: "India", lat: 12.9141, lng: 74.856, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Dharmasthala (Manjunatha Swamy)", district: "Dakshina Kannada", state: "Karnataka", country: "India", lat: 12.9568, lng: 75.3807, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Kukke Subrahmanya (Naga Kshetra)", district: "Dakshina Kannada", state: "Karnataka", country: "India", lat: 12.6644, lng: 75.6178, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Moodbidri (Jain Kashi)", district: "Dakshina Kannada", state: "Karnataka", country: "India", lat: 13.07, lng: 74.995, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Puttur (Mahalingeshwara)", district: "Dakshina Kannada", state: "Karnataka", country: "India", lat: 12.7663, lng: 75.2016, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Bantwal", district: "Dakshina Kannada", state: "Karnataka", country: "India", lat: 12.8943, lng: 75.0357, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Belthangady", district: "Dakshina Kannada", state: "Karnataka", country: "India", lat: 13.0039, lng: 75.2892, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Sullia", district: "Dakshina Kannada", state: "Karnataka", country: "India", lat: 12.5626, lng: 75.3892, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Kateel (Durgaparameshwari)", district: "Dakshina Kannada", state: "Karnataka", country: "India", lat: 13.0116, lng: 74.8465, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Polali (Rajarajeshwari)", district: "Dakshina Kannada", state: "Karnataka", country: "India", lat: 12.9347, lng: 74.9654, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "village" },
  { name: "Shivamogga (Shimoga)", district: "Shivamogga", state: "Karnataka", country: "India", lat: 13.9299, lng: 75.5681, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Sagar (Jog Falls)", district: "Shivamogga", state: "Karnataka", country: "India", lat: 14.1652, lng: 75.0298, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Thirthahalli (Tunga River)", district: "Shivamogga", state: "Karnataka", country: "India", lat: 13.6894, lng: 75.2447, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Bhadravathi", district: "Shivamogga", state: "Karnataka", country: "India", lat: 13.84, lng: 75.7, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Mattur (Sanskrit Speaking Village)", district: "Shivamogga", state: "Karnataka", country: "India", lat: 13.9056, lng: 75.6028, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "village" },
  { name: "Shikaripura", district: "Shivamogga", state: "Karnataka", country: "India", lat: 14.2694, lng: 75.3528, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Soraba", district: "Shivamogga", state: "Karnataka", country: "India", lat: 14.3822, lng: 75.0933, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Hosanagara", district: "Shivamogga", state: "Karnataka", country: "India", lat: 13.9167, lng: 75.0667, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Sigandur (Chowdeshwari)", district: "Shivamogga", state: "Karnataka", country: "India", lat: 14.1039, lng: 74.8814, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Chikkamagaluru (Chikmagalur)", district: "Chikkamagaluru", state: "Karnataka", country: "India", lat: 13.3161, lng: 75.772, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Sringeri (Sharada Peetham)", district: "Chikkamagaluru", state: "Karnataka", country: "India", lat: 13.4194, lng: 75.2575, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Horanadu (Annapoorneshwari)", district: "Chikkamagaluru", state: "Karnataka", country: "India", lat: 13.2731, lng: 75.3403, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Kadur", district: "Chikkamagaluru", state: "Karnataka", country: "India", lat: 13.5539, lng: 76.0125, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Tarikere", district: "Chikkamagaluru", state: "Karnataka", country: "India", lat: 13.7144, lng: 75.8156, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Mudigere", district: "Chikkamagaluru", state: "Karnataka", country: "India", lat: 13.1367, lng: 75.6428, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Koppa", district: "Chikkamagaluru", state: "Karnataka", country: "India", lat: 13.5333, lng: 75.3667, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Narasimharajapura (Balehonnur)", district: "Chikkamagaluru", state: "Karnataka", country: "India", lat: 13.6167, lng: 75.5167, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Hassan", district: "Hassan", state: "Karnataka", country: "India", lat: 13.0033, lng: 76.1004, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Belur (Chennakeshava Temple)", district: "Hassan", state: "Karnataka", country: "India", lat: 13.1633, lng: 75.8644, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Halebidu (Hoysaleshwara Temple)", district: "Hassan", state: "Karnataka", country: "India", lat: 13.2167, lng: 75.9833, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Shravanabelagola (Bahubali)", district: "Hassan", state: "Karnataka", country: "India", lat: 12.8572, lng: 76.4864, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Sakleshpur", district: "Hassan", state: "Karnataka", country: "India", lat: 12.9736, lng: 75.7878, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Channarayapatna", district: "Hassan", state: "Karnataka", country: "India", lat: 12.9064, lng: 76.3889, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Holenarasipura", district: "Hassan", state: "Karnataka", country: "India", lat: 12.7883, lng: 76.2422, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Arkalgud", district: "Hassan", state: "Karnataka", country: "India", lat: 12.7667, lng: 76.05, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Alur", district: "Hassan", state: "Karnataka", country: "India", lat: 12.9833, lng: 75.9833, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "village" },
  { name: "Mandya (Sugar City)", district: "Mandya", state: "Karnataka", country: "India", lat: 12.5218, lng: 76.8951, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Srirangapatna (Ranganathaswamy)", district: "Mandya", state: "Karnataka", country: "India", lat: 12.4239, lng: 76.6833, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Melukote (Cheluvanarayana Swamy)", district: "Mandya", state: "Karnataka", country: "India", lat: 12.6631, lng: 76.6578, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Maddur (Tiffins & Temple)", district: "Mandya", state: "Karnataka", country: "India", lat: 12.5847, lng: 77.045, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Malavalli", district: "Mandya", state: "Karnataka", country: "India", lat: 12.3833, lng: 77.0667, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Pandavapura", district: "Mandya", state: "Karnataka", country: "India", lat: 12.4967, lng: 76.6717, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Nagamangala", district: "Mandya", state: "Karnataka", country: "India", lat: 12.8167, lng: 76.75, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Krishnarajpet (K.R. Pet)", district: "Mandya", state: "Karnataka", country: "India", lat: 12.6667, lng: 76.4833, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Tumakuru (Tumkur)", district: "Tumakuru", state: "Karnataka", country: "India", lat: 13.3379, lng: 77.1173, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Tiptur (Kalpataru Nadu)", district: "Tumakuru", state: "Karnataka", country: "India", lat: 13.2575, lng: 76.4789, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Madhugiri (Asia Monolith Fort)", district: "Tumakuru", state: "Karnataka", country: "India", lat: 13.6633, lng: 77.2089, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Siddaganga (Sri Shivakumara Swamiji)", district: "Tumakuru", state: "Karnataka", country: "India", lat: 13.3167, lng: 77.15, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Kunigal (Stud Farm & Lake)", district: "Tumakuru", state: "Karnataka", country: "India", lat: 13.0239, lng: 77.0267, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Sira", district: "Tumakuru", state: "Karnataka", country: "India", lat: 13.7444, lng: 76.9067, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Gubbi", district: "Tumakuru", state: "Karnataka", country: "India", lat: 13.3117, lng: 76.9406, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Turuvekere", district: "Tumakuru", state: "Karnataka", country: "India", lat: 13.1611, lng: 76.6667, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Pavagada", district: "Tumakuru", state: "Karnataka", country: "India", lat: 14.1017, lng: 77.2764, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Koratagere", district: "Tumakuru", state: "Karnataka", country: "India", lat: 13.5222, lng: 77.2361, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Chikkanayakanahalli", district: "Tumakuru", state: "Karnataka", country: "India", lat: 13.4167, lng: 76.6167, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Uttara Kannada (Karwar)", district: "Uttara Kannada", state: "Karnataka", country: "India", lat: 14.8135, lng: 74.1292, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Gokarna (Mahabaleshwara Atmalinga)", district: "Uttara Kannada", state: "Karnataka", country: "India", lat: 14.5426, lng: 74.3188, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Murudeshwara (Shiva Statue & Beach)", district: "Uttara Kannada", state: "Karnataka", country: "India", lat: 14.0944, lng: 74.4897, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Sirsi (Marikamba Temple)", district: "Uttara Kannada", state: "Karnataka", country: "India", lat: 14.6189, lng: 74.8356, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Kumta", district: "Uttara Kannada", state: "Karnataka", country: "India", lat: 14.4267, lng: 74.4089, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Honnavar (Sharavathi Backwaters)", district: "Uttara Kannada", state: "Karnataka", country: "India", lat: 14.2794, lng: 74.4439, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Bhatkal", district: "Uttara Kannada", state: "Karnataka", country: "India", lat: 13.9772, lng: 74.5517, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Ankola", district: "Uttara Kannada", state: "Karnataka", country: "India", lat: 14.6644, lng: 74.3017, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Dandeli (River Kali & Safari)", district: "Uttara Kannada", state: "Karnataka", country: "India", lat: 15.2361, lng: 74.6186, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Yellapur", district: "Uttara Kannada", state: "Karnataka", country: "India", lat: 14.9667, lng: 74.7167, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Siddapur", district: "Uttara Kannada", state: "Karnataka", country: "India", lat: 14.3333, lng: 74.9, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Haliyal", district: "Uttara Kannada", state: "Karnataka", country: "India", lat: 15.3333, lng: 74.7667, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Idagunji (Mahaganapathi)", district: "Uttara Kannada", state: "Karnataka", country: "India", lat: 14.2833, lng: 74.4833, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Banavasi (Madhukeshwara Temple)", district: "Uttara Kannada", state: "Karnataka", country: "India", lat: 14.5344, lng: 75.0119, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Belagavi (Belgaum)", district: "Belagavi", state: "Karnataka", country: "India", lat: 15.8497, lng: 74.4977, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Gokak (Gokak Falls)", district: "Belagavi", state: "Karnataka", country: "India", lat: 16.1667, lng: 74.8333, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Chikodi", district: "Belagavi", state: "Karnataka", country: "India", lat: 16.43, lng: 74.59, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Athani", district: "Belagavi", state: "Karnataka", country: "India", lat: 16.7333, lng: 75.0667, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Bailhongal", district: "Belagavi", state: "Karnataka", country: "India", lat: 15.8167, lng: 74.8667, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Saundatti (Yellamma Renuka Temple)", district: "Belagavi", state: "Karnataka", country: "India", lat: 15.7667, lng: 75.1167, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Ramdurg", district: "Belagavi", state: "Karnataka", country: "India", lat: 15.95, lng: 75.3, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Nipani", district: "Belagavi", state: "Karnataka", country: "India", lat: 16.4, lng: 74.3833, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Hukkeri", district: "Belagavi", state: "Karnataka", country: "India", lat: 16.2333, lng: 74.6, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Khanapur", district: "Belagavi", state: "Karnataka", country: "India", lat: 15.6333, lng: 74.5167, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Raybag", district: "Belagavi", state: "Karnataka", country: "India", lat: 16.4833, lng: 74.7833, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Dharwad", district: "Dharwad", state: "Karnataka", country: "India", lat: 15.4589, lng: 75.0078, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Hubballi (Hubli)", district: "Dharwad", state: "Karnataka", country: "India", lat: 15.3647, lng: 75.124, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Kundgol", district: "Dharwad", state: "Karnataka", country: "India", lat: 15.25, lng: 75.25, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Kalghatgi", district: "Dharwad", state: "Karnataka", country: "India", lat: 15.1833, lng: 74.9667, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Navalgund", district: "Dharwad", state: "Karnataka", country: "India", lat: 15.5667, lng: 75.3667, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Vijayapura (Bijapur - Gol Gumbaz)", district: "Vijayapura", state: "Karnataka", country: "India", lat: 16.8302, lng: 75.71, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Basavana Bagewadi (Basavanna Janmasthala)", district: "Vijayapura", state: "Karnataka", country: "India", lat: 16.5833, lng: 75.9667, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Indi", district: "Vijayapura", state: "Karnataka", country: "India", lat: 17.1833, lng: 75.9667, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Muddebihal", district: "Vijayapura", state: "Karnataka", country: "India", lat: 16.3333, lng: 76.1333, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Sindagi", district: "Vijayapura", state: "Karnataka", country: "India", lat: 16.9167, lng: 76.2333, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Bagalkote (Bagalkot)", district: "Bagalkote", state: "Karnataka", country: "India", lat: 16.1875, lng: 75.698, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Badami (Cave Temples & Chalukya Capital)", district: "Bagalkote", state: "Karnataka", country: "India", lat: 15.9189, lng: 75.6792, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Pattadakal (UNESCO World Heritage)", district: "Bagalkote", state: "Karnataka", country: "India", lat: 15.9497, lng: 75.8167, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Aihole (Cradle of Hindu Architecture)", district: "Bagalkote", state: "Karnataka", country: "India", lat: 16.0194, lng: 75.8822, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Ilkal (Sarees)", district: "Bagalkote", state: "Karnataka", country: "India", lat: 15.9667, lng: 76.1333, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Jamkhandi", district: "Bagalkote", state: "Karnataka", country: "India", lat: 16.5056, lng: 75.2975, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Mudhol (Mudhol Hound & Sugar)", district: "Bagalkote", state: "Karnataka", country: "India", lat: 16.35, lng: 75.2833, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Kudalasangama (Basavanna Aikya Sthala)", district: "Bagalkote", state: "Karnataka", country: "India", lat: 16.2089, lng: 76.0886, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Ballari (Bellary Fort)", district: "Ballari", state: "Karnataka", country: "India", lat: 15.1394, lng: 76.9214, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Vijayanagara (Hospet / Hosapete)", district: "Vijayanagara", state: "Karnataka", country: "India", lat: 15.2689, lng: 76.3909, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Hampi (Virupaksha & Vijayanagara Capital)", district: "Vijayanagara", state: "Karnataka", country: "India", lat: 15.335, lng: 76.46, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Sandur (Kumaraswamy Temple)", district: "Ballari", state: "Karnataka", country: "India", lat: 15.0833, lng: 76.55, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Siruguppa", district: "Ballari", state: "Karnataka", country: "India", lat: 15.6333, lng: 76.9, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Kudligi", district: "Vijayanagara", state: "Karnataka", country: "India", lat: 14.9, lng: 76.3833, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Harapanahalli", district: "Vijayanagara", state: "Karnataka", country: "India", lat: 14.8, lng: 75.9833, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Kotturu", district: "Vijayanagara", state: "Karnataka", country: "India", lat: 14.8167, lng: 76.2167, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Kalaburagi (Gulbarga - Sharanabasaveshwara)", district: "Kalaburagi", state: "Karnataka", country: "India", lat: 17.3297, lng: 76.8343, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Ganagapura (Narasimha Saraswati Dattatreya)", district: "Kalaburagi", state: "Karnataka", country: "India", lat: 17.2917, lng: 76.5278, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Sedam", district: "Kalaburagi", state: "Karnataka", country: "India", lat: 17.1833, lng: 77.2833, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Aland", district: "Kalaburagi", state: "Karnataka", country: "India", lat: 17.5667, lng: 76.5667, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Chittapur", district: "Kalaburagi", state: "Karnataka", country: "India", lat: 17.1167, lng: 77.0833, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Chincholi", district: "Kalaburagi", state: "Karnataka", country: "India", lat: 17.4667, lng: 77.4167, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Afzalpur", district: "Kalaburagi", state: "Karnataka", country: "India", lat: 17.2, lng: 76.35, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Jewargi", district: "Kalaburagi", state: "Karnataka", country: "India", lat: 16.9667, lng: 76.7667, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Bidar (Bidar Fort & Guru Nanak Jhira)", district: "Bidar", state: "Karnataka", country: "India", lat: 17.9104, lng: 77.5199, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Basavakalyan (Kalyana Sharana Movement)", district: "Bidar", state: "Karnataka", country: "India", lat: 17.8667, lng: 76.95, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Bhalki", district: "Bidar", state: "Karnataka", country: "India", lat: 18.0333, lng: 77.2167, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Humnabad", district: "Bidar", state: "Karnataka", country: "India", lat: 17.7667, lng: 77.1333, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Aurad", district: "Bidar", state: "Karnataka", country: "India", lat: 18.25, lng: 77.4333, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Raichur", district: "Raichur", state: "Karnataka", country: "India", lat: 16.2076, lng: 77.3463, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Mantralayam (Sri Raghavendra Swamy Matha - Border)", district: "Raichur", state: "Karnataka", country: "India", lat: 15.9419, lng: 77.4278, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Sindhanoor", district: "Raichur", state: "Karnataka", country: "India", lat: 15.7667, lng: 76.7667, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Manvi", district: "Raichur", state: "Karnataka", country: "India", lat: 15.9833, lng: 77.05, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Lingsugur", district: "Raichur", state: "Karnataka", country: "India", lat: 16.1667, lng: 76.5167, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Devadurga", district: "Raichur", state: "Karnataka", country: "India", lat: 16.4167, lng: 76.9333, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Maski", district: "Raichur", state: "Karnataka", country: "India", lat: 15.9667, lng: 76.6667, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "village" },
  { name: "Koppal", district: "Koppal", state: "Karnataka", country: "India", lat: 15.3486, lng: 76.1557, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Gangavathi", district: "Koppal", state: "Karnataka", country: "India", lat: 15.4333, lng: 76.5333, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Anegundi (Kishkindha - Monkey Kingdom)", district: "Koppal", state: "Karnataka", country: "India", lat: 15.3528, lng: 76.4944, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Kushtagi", district: "Koppal", state: "Karnataka", country: "India", lat: 15.75, lng: 76.2, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Yelburga", district: "Koppal", state: "Karnataka", country: "India", lat: 15.6167, lng: 76.0167, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Gadag", district: "Gadag", state: "Karnataka", country: "India", lat: 15.4167, lng: 75.6333, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Ron", district: "Gadag", state: "Karnataka", country: "India", lat: 15.7, lng: 75.7333, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Shirhatti", district: "Gadag", state: "Karnataka", country: "India", lat: 15.2333, lng: 75.5833, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Nargund", district: "Gadag", state: "Karnataka", country: "India", lat: 15.7167, lng: 75.3833, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Mundargi", district: "Gadag", state: "Karnataka", country: "India", lat: 15.2, lng: 75.9, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Haveri", district: "Haveri", state: "Karnataka", country: "India", lat: 14.7958, lng: 75.3994, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Ranebennur (Blackbuck Sanctuary)", district: "Haveri", state: "Karnataka", country: "India", lat: 14.6214, lng: 75.6231, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Byadgi (Chilli Market)", district: "Haveri", state: "Karnataka", country: "India", lat: 14.6833, lng: 75.4833, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Hangal", district: "Haveri", state: "Karnataka", country: "India", lat: 14.7667, lng: 75.1333, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Shiggaon", district: "Haveri", state: "Karnataka", country: "India", lat: 14.9833, lng: 75.2333, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Savanur", district: "Haveri", state: "Karnataka", country: "India", lat: 14.9667, lng: 75.35, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Hirekerur", district: "Haveri", state: "Karnataka", country: "India", lat: 14.4667, lng: 75.3833, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Davanagere (Benne Dosa City)", district: "Davanagere", state: "Karnataka", country: "India", lat: 14.4644, lng: 75.9218, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Harihara (Harihareshwara Temple)", district: "Davanagere", state: "Karnataka", country: "India", lat: 14.5167, lng: 75.8, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Channagiri", district: "Davanagere", state: "Karnataka", country: "India", lat: 14.0333, lng: 75.9333, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Honnali", district: "Davanagere", state: "Karnataka", country: "India", lat: 14.2444, lng: 75.6444, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Jagalur", district: "Davanagere", state: "Karnataka", country: "India", lat: 14.5167, lng: 76.35, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Chitradurga (Seven Hills Fort)", district: "Chitradurga", state: "Karnataka", country: "India", lat: 14.2251, lng: 76.398, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Challakere (Science City)", district: "Chitradurga", state: "Karnataka", country: "India", lat: 14.3167, lng: 76.65, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Hiriyur", district: "Chitradurga", state: "Karnataka", country: "India", lat: 13.95, lng: 76.6167, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Holalkere", district: "Chitradurga", state: "Karnataka", country: "India", lat: 14.0333, lng: 76.1833, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Hosadurga", district: "Chitradurga", state: "Karnataka", country: "India", lat: 13.8, lng: 76.2833, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Molakalmuru (Sarees)", district: "Chitradurga", state: "Karnataka", country: "India", lat: 14.7167, lng: 76.75, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Kolar (Kolaramma & Someshwara)", district: "Kolar", state: "Karnataka", country: "India", lat: 13.1358, lng: 78.134, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "KGF (Kolar Gold Fields)", district: "Kolar", state: "Karnataka", country: "India", lat: 12.96, lng: 78.27, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Bangarapet", district: "Kolar", state: "Karnataka", country: "India", lat: 12.99, lng: 78.2, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Malur", district: "Kolar", state: "Karnataka", country: "India", lat: 13.01, lng: 77.94, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Mulbagal (Anjaneya Temple)", district: "Kolar", state: "Karnataka", country: "India", lat: 13.1667, lng: 78.4, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Srinivaspur (Mango Capital)", district: "Kolar", state: "Karnataka", country: "India", lat: 13.3333, lng: 78.2167, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Chikkaballapura (Nandi Hills)", district: "Chikkaballapura", state: "Karnataka", country: "India", lat: 13.4325, lng: 77.7275, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Chintamani", district: "Chikkaballapura", state: "Karnataka", country: "India", lat: 13.4, lng: 78.0667, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Gauribidanur", district: "Chikkaballapura", state: "Karnataka", country: "India", lat: 13.6167, lng: 77.5167, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Bagepalli", district: "Chikkaballapura", state: "Karnataka", country: "India", lat: 13.7833, lng: 77.7833, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Sidlaghatta", district: "Chikkaballapura", state: "Karnataka", country: "India", lat: 13.3833, lng: 77.8667, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Gudibanda", district: "Chikkaballapura", state: "Karnataka", country: "India", lat: 13.6667, lng: 77.7, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Chamarajanagar", district: "Chamarajanagar", state: "Karnataka", country: "India", lat: 11.9261, lng: 76.9437, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Kollegal", district: "Chamarajanagar", state: "Karnataka", country: "India", lat: 12.15, lng: 77.1167, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Gundlupet (Bandipur Gate)", district: "Chamarajanagar", state: "Karnataka", country: "India", lat: 11.8, lng: 76.6833, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Yelandur (Biligiriranga Hills)", district: "Chamarajanagar", state: "Karnataka", country: "India", lat: 12.0667, lng: 77.0333, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Male Mahadeshwara Hills (MM Hills)", district: "Chamarajanagar", state: "Karnataka", country: "India", lat: 12.0167, lng: 77.5667, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Ramanagara (Silk City & Sholay Rocks)", district: "Ramanagara", state: "Karnataka", country: "India", lat: 12.715, lng: 77.281, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Channapatna (Toy Town)", district: "Ramanagara", state: "Karnataka", country: "India", lat: 12.65, lng: 77.2, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Kanakapura (Mekedatu)", district: "Ramanagara", state: "Karnataka", country: "India", lat: 12.55, lng: 77.4167, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Magadi (Ranganatha Swamy)", district: "Ramanagara", state: "Karnataka", country: "India", lat: 12.9667, lng: 77.2333, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Kodagu (Madikeri / Coorg)", district: "Kodagu", state: "Karnataka", country: "India", lat: 12.4244, lng: 75.7382, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Talakaveri (Cauvery Birthplace)", district: "Kodagu", state: "Karnataka", country: "India", lat: 12.3833, lng: 75.5, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Somwarpet", district: "Kodagu", state: "Karnataka", country: "India", lat: 12.6, lng: 75.8667, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Virajpet", district: "Kodagu", state: "Karnataka", country: "India", lat: 12.2, lng: 75.8, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Kushalnagar (Golden Temple)", district: "Kodagu", state: "Karnataka", country: "India", lat: 12.45, lng: 75.9667, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Bhagamandala (Triveni Sangama)", district: "Kodagu", state: "Karnataka", country: "India", lat: 12.3833, lng: 75.5333, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Yadgir", district: "Yadgir", state: "Karnataka", country: "India", lat: 16.7644, lng: 77.1378, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Shahapur", district: "Yadgir", state: "Karnataka", country: "India", lat: 16.7, lng: 76.8333, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Surpur (Shorapur)", district: "Yadgir", state: "Karnataka", country: "India", lat: 16.5167, lng: 76.7667, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  // --- ANDHRA PRADESH (All 26 Districts & Pilgrimage Centers) ---
  { name: "Tirupati (Sri Venkateshwara Balaji)", district: "Tirupati", state: "Andhra Pradesh", country: "India", lat: 13.6288, lng: 79.4192, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Visakhapatnam (Vizag)", district: "Visakhapatnam", state: "Andhra Pradesh", country: "India", lat: 17.6868, lng: 83.2185, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Vijayawada (Kanaka Durga)", district: "NTR", state: "Andhra Pradesh", country: "India", lat: 16.5062, lng: 80.648, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Guntur", district: "Guntur", state: "Andhra Pradesh", country: "India", lat: 16.3067, lng: 80.4365, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Amaravati (Capital & Stupa)", district: "Guntur", state: "Andhra Pradesh", country: "India", lat: 16.5819, lng: 80.3583, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Srisailam (Mallikarjuna Jyotirlinga)", district: "Nandyal", state: "Andhra Pradesh", country: "India", lat: 16.0744, lng: 78.8683, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Nellore", district: "Sri Potti Sriramulu Nellore", state: "Andhra Pradesh", country: "India", lat: 14.4426, lng: 79.9865, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Kurnool", district: "Kurnool", state: "Andhra Pradesh", country: "India", lat: 15.8281, lng: 78.0373, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Kakinada", district: "Kakinada", state: "Andhra Pradesh", country: "India", lat: 16.9891, lng: 82.2475, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Rajahmundry (Rajamahendravaram)", district: "East Godavari", state: "Andhra Pradesh", country: "India", lat: 17.0005, lng: 81.804, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Kadapa (YSR Kadapa)", district: "YSR Kadapa", state: "Andhra Pradesh", country: "India", lat: 14.4673, lng: 78.8242, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Anantapur", district: "Anantapur", state: "Andhra Pradesh", country: "India", lat: 14.6819, lng: 77.6006, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Puttaparthi (Prasanthi Nilayam)", district: "Sri Sathya Sai", state: "Andhra Pradesh", country: "India", lat: 14.1678, lng: 77.8114, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Lepakshi (Veerabhadra Temple & Nandi)", district: "Sri Sathya Sai", state: "Andhra Pradesh", country: "India", lat: 13.8058, lng: 77.6083, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Chittoor", district: "Chittoor", state: "Andhra Pradesh", country: "India", lat: 13.2172, lng: 79.1003, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Eluru", district: "Eluru", state: "Andhra Pradesh", country: "India", lat: 16.7107, lng: 81.0952, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Ongole", district: "Prakasam", state: "Andhra Pradesh", country: "India", lat: 15.5057, lng: 80.0499, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Srikakulam (Arasavalli Surya)", district: "Srikakulam", state: "Andhra Pradesh", country: "India", lat: 18.2949, lng: 83.8938, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Vizianagaram", district: "Vizianagaram", state: "Andhra Pradesh", country: "India", lat: 18.1124, lng: 83.3976, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Machilipatnam", district: "Krishna", state: "Andhra Pradesh", country: "India", lat: 16.1875, lng: 81.1389, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Bhimavaram (Somarama Temple)", district: "West Godavari", state: "Andhra Pradesh", country: "India", lat: 16.5449, lng: 81.5212, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Kanipakam (Varasiddhi Vinayaka)", district: "Chittoor", state: "Andhra Pradesh", country: "India", lat: 13.25, lng: 79.0333, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Srikalahasti (Vayu Linga)", district: "Tirupati", state: "Andhra Pradesh", country: "India", lat: 13.7497, lng: 79.6984, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Ahobilam (Nava Narasimha Kshetra)", district: "Nandyal", state: "Andhra Pradesh", country: "India", lat: 15.1333, lng: 78.7167, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Simhachalam (Varaha Lakshmi Narasimha)", district: "Visakhapatnam", state: "Andhra Pradesh", country: "India", lat: 17.7667, lng: 83.25, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Draksharamam (Bhimeswara Swamy)", district: "Konaseema", state: "Andhra Pradesh", country: "India", lat: 16.79, lng: 82.06, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Annavaram (Veera Venkata Satyanarayana)", district: "Kakinada", state: "Andhra Pradesh", country: "India", lat: 17.2833, lng: 82.4, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  // --- TELANGANA (All Districts & Heritage) ---
  { name: "Hyderabad (Bhagyanagar)", district: "Hyderabad", state: "Telangana", country: "India", lat: 17.385, lng: 78.4867, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Secunderabad", district: "Hyderabad", state: "Telangana", country: "India", lat: 17.4399, lng: 78.4983, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Warangal (Thousand Pillar & Ramappa)", district: "Warangal", state: "Telangana", country: "India", lat: 17.9689, lng: 79.5941, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Nizamabad", district: "Nizamabad", state: "Telangana", country: "India", lat: 18.6725, lng: 78.0941, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Karimnagar", district: "Karimnagar", state: "Telangana", country: "India", lat: 18.4386, lng: 79.1288, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Khammam", district: "Khammam", state: "Telangana", country: "India", lat: 17.2473, lng: 80.1514, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Mahbubnagar", district: "Mahbubnagar", state: "Telangana", country: "India", lat: 16.7488, lng: 77.9863, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Nalgonda", district: "Nalgonda", state: "Telangana", country: "India", lat: 17.05, lng: 79.2667, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Adilabad", district: "Adilabad", state: "Telangana", country: "India", lat: 19.6667, lng: 78.5333, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Yadagirigutta (Sri Lakshmi Narasimha)", district: "Yadadri Bhuvanagiri", state: "Telangana", country: "India", lat: 17.5878, lng: 78.9481, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Bhadrachalam (Sita Ramachandra Swamy)", district: "Bhadradri Kothagudem", state: "Telangana", country: "India", lat: 17.6689, lng: 80.8936, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Basara (Jnana Saraswati Temple)", district: "Nirmal", state: "Telangana", country: "India", lat: 18.975, lng: 77.9556, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Vemulawada (Rajarajeshwara Swamy)", district: "Rajanna Sircilla", state: "Telangana", country: "India", lat: 18.4667, lng: 78.8667, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Alampur (Jogulamba Shakti Peetha)", district: "Jogulamba Gadwal", state: "Telangana", country: "India", lat: 15.8778, lng: 78.1311, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  // --- MAHARASHTRA (All Major Districts & Jyotirlingas) ---
  { name: "Mumbai City", district: "Mumbai City", state: "Maharashtra", country: "India", lat: 18.922, lng: 72.8347, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Mumbai Suburban", district: "Mumbai Suburban", state: "Maharashtra", country: "India", lat: 19.076, lng: 72.8777, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Pune (Oxford of the East)", district: "Pune", state: "Maharashtra", country: "India", lat: 18.5204, lng: 73.8567, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Alandi (Sant Dnyaneshwar Samadhi)", district: "Pune", state: "Maharashtra", country: "India", lat: 18.6767, lng: 73.8967, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Dehu (Sant Tukaram Maharaj)", district: "Pune", state: "Maharashtra", country: "India", lat: 18.7183, lng: 73.7683, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Bhimashankar (Jyotirlinga)", district: "Pune", state: "Maharashtra", country: "India", lat: 19.0722, lng: 73.5358, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Nagpur (Orange City)", district: "Nagpur", state: "Maharashtra", country: "India", lat: 21.1458, lng: 79.0882, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Nashik (Kumbh Mela & Godavari)", district: "Nashik", state: "Maharashtra", country: "India", lat: 19.9975, lng: 73.7898, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Trimbakeshwar (Jyotirlinga)", district: "Nashik", state: "Maharashtra", country: "India", lat: 19.9325, lng: 73.5306, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Shirdi (Sai Baba Sansthan)", district: "Ahmednagar", state: "Maharashtra", country: "India", lat: 19.7667, lng: 74.4767, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Shani Shingnapur", district: "Ahmednagar", state: "Maharashtra", country: "India", lat: 19.3986, lng: 74.8219, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Kolhapur (Mahalakshmi Temple)", district: "Kolhapur", state: "Maharashtra", country: "India", lat: 16.705, lng: 74.2433, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Solapur", district: "Solapur", state: "Maharashtra", country: "India", lat: 17.6599, lng: 75.9064, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Pandharpur (Vithoba Vitthal Temple)", district: "Solapur", state: "Maharashtra", country: "India", lat: 17.6775, lng: 75.3283, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Chhatrapati Sambhajinagar (Aurangabad - Ellora)", district: "Aurangabad", state: "Maharashtra", country: "India", lat: 19.8762, lng: 75.3433, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Grishneshwar (Jyotirlinga & Ellora)", district: "Aurangabad", state: "Maharashtra", country: "India", lat: 20.0239, lng: 75.1706, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Nanded (Hazur Sahib Gurudwara)", district: "Nanded", state: "Maharashtra", country: "India", lat: 19.1383, lng: 77.321, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Thane", district: "Thane", state: "Maharashtra", country: "India", lat: 19.2183, lng: 72.9781, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Navi Mumbai", district: "Thane", state: "Maharashtra", country: "India", lat: 19.033, lng: 73.0297, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Kalyan", district: "Thane", state: "Maharashtra", country: "India", lat: 19.2437, lng: 73.1355, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Satara", district: "Satara", state: "Maharashtra", country: "India", lat: 17.6805, lng: 74.0183, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Mahabaleshwar (Panchganga Temple)", district: "Satara", state: "Maharashtra", country: "India", lat: 17.9237, lng: 73.6586, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Ratnagiri (Ganpatipule Beach Temple)", district: "Ratnagiri", state: "Maharashtra", country: "India", lat: 16.9902, lng: 73.312, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Sindhudurg (Malvan)", district: "Sindhudurg", state: "Maharashtra", country: "India", lat: 16.035, lng: 73.4739, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "district" },
  { name: "Parli Vaijnath (Jyotirlinga)", district: "Beed", state: "Maharashtra", country: "India", lat: 18.8483, lng: 76.5333, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Aundha Nagnath (Jyotirlinga)", district: "Hingoli", state: "Maharashtra", country: "India", lat: 19.5372, lng: 77.0422, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  // --- TAMIL NADU (All Districts & Famous Kshetrams) ---
  { name: "Chennai (Madras)", district: "Chennai", state: "Tamil Nadu", country: "India", lat: 13.0827, lng: 80.2707, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Mylapore (Kapaleeshwarar Temple)", district: "Chennai", state: "Tamil Nadu", country: "India", lat: 13.0336, lng: 80.2694, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Madurai (Meenakshi Amman Temple)", district: "Madurai", state: "Tamil Nadu", country: "India", lat: 9.9252, lng: 78.1198, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Coimbatore", district: "Coimbatore", state: "Tamil Nadu", country: "India", lat: 11.0168, lng: 76.9558, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Tiruchirappalli (Trichy - Srirangam)", district: "Tiruchirappalli", state: "Tamil Nadu", country: "India", lat: 10.7905, lng: 78.7047, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Samayapuram (Mariamman Temple)", district: "Tiruchirappalli", state: "Tamil Nadu", country: "India", lat: 10.9256, lng: 78.7397, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Thanjavur (Brihadisvara Peruvudaiyar)", district: "Thanjavur", state: "Tamil Nadu", country: "India", lat: 10.787, lng: 79.1378, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Kumbakonam (Temple City - Mahamaham)", district: "Thanjavur", state: "Tamil Nadu", country: "India", lat: 10.9602, lng: 79.3845, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Swamimalai (Murugan Arupadaiveedu)", district: "Thanjavur", state: "Tamil Nadu", country: "India", lat: 10.9567, lng: 79.3283, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Kanchipuram (City of Thousand Temples)", district: "Kanchipuram", state: "Tamil Nadu", country: "India", lat: 12.8342, lng: 79.7036, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Tiruvannamalai (Arunachaleswarar & Ramana)", district: "Tiruvannamalai", state: "Tamil Nadu", country: "India", lat: 12.2253, lng: 79.0747, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Rameswaram (Ramanathaswamy Jyotirlinga)", district: "Ramanathapuram", state: "Tamil Nadu", country: "India", lat: 9.2876, lng: 79.3129, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Chidambaram (Nataraja Temple - Akasha)", district: "Cuddalore", state: "Tamil Nadu", country: "India", lat: 11.3992, lng: 79.6931, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Palani (Dhandayuthapani Swamy)", district: "Dindigul", state: "Tamil Nadu", country: "India", lat: 10.45, lng: 77.5167, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Tiruchendur (Subrahmanya Swamy Beach)", district: "Thoothukudi", state: "Tamil Nadu", country: "India", lat: 8.495, lng: 78.1256, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Kanyakumari (Bhagavathy & Vivekananda Rock)", district: "Kanyakumari", state: "Tamil Nadu", country: "India", lat: 8.0883, lng: 77.5385, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Salem", district: "Salem", state: "Tamil Nadu", country: "India", lat: 11.6643, lng: 78.146, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Tirunelveli (Nellaiappar Temple)", district: "Tirunelveli", state: "Tamil Nadu", country: "India", lat: 8.7139, lng: 77.7567, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Vellore (Jalakanteswarar & Sripuram Golden)", district: "Vellore", state: "Tamil Nadu", country: "India", lat: 12.9165, lng: 79.1325, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Erode", district: "Erode", state: "Tamil Nadu", country: "India", lat: 11.341, lng: 77.7172, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Tiruppur", district: "Tiruppur", state: "Tamil Nadu", country: "India", lat: 11.1085, lng: 77.3411, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Nagapattinam", district: "Nagapattinam", state: "Tamil Nadu", country: "India", lat: 10.7672, lng: 79.8449, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Velankanni", district: "Nagapattinam", state: "Tamil Nadu", country: "India", lat: 10.6808, lng: 79.8497, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Mahabalipuram (Shore Temple)", district: "Chengalpattu", state: "Tamil Nadu", country: "India", lat: 12.6269, lng: 80.1928, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Udhagamandalam (Ooty)", district: "Nilgiris", state: "Tamil Nadu", country: "India", lat: 11.41, lng: 76.695, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  // --- KERALA (All 14 Districts & Sacred Kshetrams) ---
  { name: "Thiruvananthapuram (Trivandrum)", district: "Thiruvananthapuram", state: "Kerala", country: "India", lat: 8.5241, lng: 76.9366, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Sree Padmanabhaswamy Temple", district: "Thiruvananthapuram", state: "Kerala", country: "India", lat: 8.483, lng: 76.9436, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Kochi (Cochin / Ernakulam)", district: "Ernakulam", state: "Kerala", country: "India", lat: 9.9312, lng: 76.2673, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Kalady (Adi Shankaracharya Janmasthalam)", district: "Ernakulam", state: "Kerala", country: "India", lat: 10.1667, lng: 76.4333, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Chottanikkara (Bhagavathy Temple)", district: "Ernakulam", state: "Kerala", country: "India", lat: 9.9333, lng: 76.3833, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Thrissur (Cultural Capital - Pooram)", district: "Thrissur", state: "Kerala", country: "India", lat: 10.5276, lng: 76.2144, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Guruvayur (Sri Krishna Temple)", district: "Thrissur", state: "Kerala", country: "India", lat: 10.5947, lng: 76.0411, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Sabarimala (Swami Ayyappan Temple)", district: "Pathanamthitta", state: "Kerala", country: "India", lat: 9.4406, lng: 77.0811, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Kozhikode (Calicut)", district: "Kozhikode", state: "Kerala", country: "India", lat: 11.2588, lng: 75.7804, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Kollam (Quilon)", district: "Kollam", state: "Kerala", country: "India", lat: 8.8932, lng: 76.6141, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Alappuzha (Alleppey Backwaters)", district: "Alappuzha", state: "Kerala", country: "India", lat: 9.4981, lng: 76.3388, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Ambalapuzha (Sri Krishna Temple)", district: "Alappuzha", state: "Kerala", country: "India", lat: 9.3833, lng: 76.3667, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Kottayam", district: "Kottayam", state: "Kerala", country: "India", lat: 9.5916, lng: 76.5222, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Ettumanoor (Mahadeva Temple)", district: "Kottayam", state: "Kerala", country: "India", lat: 9.6667, lng: 76.5667, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Palakkad (Palghat)", district: "Palakkad", state: "Kerala", country: "India", lat: 10.7867, lng: 76.6548, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Kannur", district: "Kannur", state: "Kerala", country: "India", lat: 11.8745, lng: 75.3704, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Kasaragod (Bekal Fort & Madhur Temple)", district: "Kasaragod", state: "Kerala", country: "India", lat: 12.5102, lng: 74.9852, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Wayanad (Kalpetta)", district: "Wayanad", state: "Kerala", country: "India", lat: 11.605, lng: 76.083, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "district" },
  { name: "Idukki (Munnar)", district: "Idukki", state: "Kerala", country: "India", lat: 9.85, lng: 76.9667, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "district" },
  // --- UTTAR PRADESH (Major Districts & Sacred Tirthas) ---
  { name: "Varanasi (Kashi - Kashi Vishwanath)", district: "Varanasi", state: "Uttar Pradesh", country: "India", lat: 25.3176, lng: 82.9739, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Ayodhya (Sri Rama Janmabhoomi)", district: "Ayodhya", state: "Uttar Pradesh", country: "India", lat: 26.7922, lng: 82.1998, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Mathura (Sri Krishna Janmabhoomi)", district: "Mathura", state: "Uttar Pradesh", country: "India", lat: 27.4924, lng: 77.6737, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Vrindavan (Banke Bihari & Prem Mandir)", district: "Mathura", state: "Uttar Pradesh", country: "India", lat: 27.5806, lng: 77.7006, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Barsana (Radharani Temple)", district: "Mathura", state: "Uttar Pradesh", country: "India", lat: 27.65, lng: 77.3833, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Gokul (Nanda Bhavan)", district: "Mathura", state: "Uttar Pradesh", country: "India", lat: 27.45, lng: 77.7167, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Govardhan (Parikrama & Dan Ghati)", district: "Mathura", state: "Uttar Pradesh", country: "India", lat: 27.5, lng: 77.4667, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Prayagraj (Allahabad - Triveni Sangam)", district: "Prayagraj", state: "Uttar Pradesh", country: "India", lat: 25.4358, lng: 81.8463, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Lucknow (Capital City)", district: "Lucknow", state: "Uttar Pradesh", country: "India", lat: 26.8467, lng: 80.9462, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Kanpur", district: "Kanpur Nagar", state: "Uttar Pradesh", country: "India", lat: 26.4499, lng: 80.3319, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Agra (Taj Mahal)", district: "Agra", state: "Uttar Pradesh", country: "India", lat: 27.1767, lng: 78.0081, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Gorakhpur (Gorakhnath Temple)", district: "Gorakhpur", state: "Uttar Pradesh", country: "India", lat: 26.7606, lng: 83.3732, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Noida", district: "Gautam Buddha Nagar", state: "Uttar Pradesh", country: "India", lat: 28.5355, lng: 77.391, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Ghaziabad", district: "Ghaziabad", state: "Uttar Pradesh", country: "India", lat: 28.6692, lng: 77.4538, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Naimisharanya (88,000 Sages Tirtha)", district: "Sitapur", state: "Uttar Pradesh", country: "India", lat: 27.35, lng: 80.4833, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Chitrakoot (Kamadgiri & Ramghat)", district: "Chitrakoot", state: "Uttar Pradesh", country: "India", lat: 25.1833, lng: 80.8667, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Vindhyachal (Vindhyavasini Devi)", district: "Mirzapur", state: "Uttar Pradesh", country: "India", lat: 25.1667, lng: 82.5, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Kushinagar (Mahaparinirvana Stupa)", district: "Kushinagar", state: "Uttar Pradesh", country: "India", lat: 26.7408, lng: 83.889, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Sarnath (Deer Park & Ashoka Pillar)", district: "Varanasi", state: "Uttar Pradesh", country: "India", lat: 25.3761, lng: 83.0228, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Jhansi", district: "Jhansi", state: "Uttar Pradesh", country: "India", lat: 25.4484, lng: 78.5685, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Bareilly", district: "Bareilly", state: "Uttar Pradesh", country: "India", lat: 28.367, lng: 79.4304, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Aligarh", district: "Aligarh", state: "Uttar Pradesh", country: "India", lat: 27.8974, lng: 78.088, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Meerut", district: "Meerut", state: "Uttar Pradesh", country: "India", lat: 28.9845, lng: 77.7064, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  // --- GUJARAT (All Major Districts & Somnath / Dwarka) ---
  { name: "Ahmedabad (Karnavati)", district: "Ahmedabad", state: "Gujarat", country: "India", lat: 23.0225, lng: 72.5714, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Gandhinagar (Akshardham)", district: "Gandhinagar", state: "Gujarat", country: "India", lat: 23.2156, lng: 72.6369, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Dwarka (Dwarkadhish Temple)", district: "Devbhoomi Dwarka", state: "Gujarat", country: "India", lat: 22.2442, lng: 68.9685, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Bet Dwarka", district: "Devbhoomi Dwarka", state: "Gujarat", country: "India", lat: 22.4411, lng: 69.1172, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Somnath (First Jyotirlinga)", district: "Gir Somnath", state: "Gujarat", country: "India", lat: 20.888, lng: 70.4012, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Ambaji (Arasuri Ambaji Shakti Peetha)", district: "Banaskantha", state: "Gujarat", country: "India", lat: 24.3333, lng: 72.85, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Dakore (Ranchhodraiji Temple)", district: "Kheda", state: "Gujarat", country: "India", lat: 22.7561, lng: 73.1492, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Pavagadh (Kalika Mata Temple)", district: "Panchmahal", state: "Gujarat", country: "India", lat: 22.4667, lng: 73.5333, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Palitana (Shatrunjaya Jain Temples)", district: "Bhavnagar", state: "Gujarat", country: "India", lat: 21.5233, lng: 71.8317, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Surat", district: "Surat", state: "Gujarat", country: "India", lat: 21.1702, lng: 72.8311, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Vadodara (Baroda)", district: "Vadodara", state: "Gujarat", country: "India", lat: 22.3072, lng: 73.1812, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Rajkot", district: "Rajkot", state: "Gujarat", country: "India", lat: 22.3039, lng: 70.8022, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Bhavnagar", district: "Bhavnagar", state: "Gujarat", country: "India", lat: 21.7645, lng: 72.1519, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Jamnagar", district: "Jamnagar", state: "Gujarat", country: "India", lat: 22.4707, lng: 70.0577, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Junagadh (Girnar Hills)", district: "Junagadh", state: "Gujarat", country: "India", lat: 21.5222, lng: 70.4579, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Kevadia (Statue of Unity)", district: "Narmada", state: "Gujarat", country: "India", lat: 21.838, lng: 73.7191, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Bhuj (Kutch)", district: "Kutch", state: "Gujarat", country: "India", lat: 23.242, lng: 69.6669, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Patan (Rani ki Vav)", district: "Patan", state: "Gujarat", country: "India", lat: 23.8504, lng: 72.1266, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Modhera (Sun Temple)", district: "Mehsana", state: "Gujarat", country: "India", lat: 23.5833, lng: 72.1333, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  // --- RAJASTHAN (Districts & Holy Sites) ---
  { name: "Jaipur (Pink City - Govind Dev Ji)", district: "Jaipur", state: "Rajasthan", country: "India", lat: 26.9124, lng: 75.7873, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Jodhpur (Sun City)", district: "Jodhpur", state: "Rajasthan", country: "India", lat: 26.2389, lng: 73.0243, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Udaipur (City of Lakes - Jagdish Mandir)", district: "Udaipur", state: "Rajasthan", country: "India", lat: 24.5854, lng: 73.7125, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Nathdwara (Shreenathji Temple)", district: "Rajsamand", state: "Rajasthan", country: "India", lat: 24.9333, lng: 73.8167, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Pushkar (Brahma Temple & Sacred Lake)", district: "Ajmer", state: "Rajasthan", country: "India", lat: 26.4889, lng: 74.5511, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Ajmer (Ajmer Sharif)", district: "Ajmer", state: "Rajasthan", country: "India", lat: 26.4499, lng: 74.6399, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Khatu (Khatu Shyam Ji)", district: "Sikar", state: "Rajasthan", country: "India", lat: 27.3606, lng: 75.4056, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Salasar (Salasar Balaji Mandir)", district: "Churu", state: "Rajasthan", country: "India", lat: 27.7247, lng: 74.7236, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Bikaner", district: "Bikaner", state: "Rajasthan", country: "India", lat: 28.0229, lng: 73.3119, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Deshnoke (Karni Mata Temple)", district: "Bikaner", state: "Rajasthan", country: "India", lat: 27.7917, lng: 73.3444, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Mount Abu (Dilwara Temples & Arbuda Devi)", district: "Sirohi", state: "Rajasthan", country: "India", lat: 24.5926, lng: 72.7156, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Kota", district: "Kota", state: "Rajasthan", country: "India", lat: 25.2138, lng: 75.8648, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Chittorgarh", district: "Chittorgarh", state: "Rajasthan", country: "India", lat: 24.8887, lng: 74.6269, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Jaisalmer (Golden City)", district: "Jaisalmer", state: "Rajasthan", country: "India", lat: 26.9157, lng: 70.9083, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  // --- MADHYA PRADESH (Jyotirlingas & Cultural Hubs) ---
  { name: "Bhopal", district: "Bhopal", state: "Madhya Pradesh", country: "India", lat: 23.2599, lng: 77.4126, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Indore (Khajrana Ganesh)", district: "Indore", state: "Madhya Pradesh", country: "India", lat: 22.7196, lng: 75.8577, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Ujjain (Mahakaleshwar Jyotirlinga)", district: "Ujjain", state: "Madhya Pradesh", country: "India", lat: 23.1765, lng: 75.7885, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Omkareshwar (Jyotirlinga & Narmada)", district: "Khandwa", state: "Madhya Pradesh", country: "India", lat: 22.2433, lng: 76.15, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Gwalior (Fort & Sun Temple)", district: "Gwalior", state: "Madhya Pradesh", country: "India", lat: 26.2183, lng: 78.1828, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Jabalpur (Bhedaghat Marble Rocks)", district: "Jabalpur", state: "Madhya Pradesh", country: "India", lat: 23.1815, lng: 79.9864, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Khajuraho (UNESCO Temples)", district: "Chhatarpur", state: "Madhya Pradesh", country: "India", lat: 24.8318, lng: 79.9199, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Maihar (Maa Sharda Temple)", district: "Satna", state: "Madhya Pradesh", country: "India", lat: 24.2667, lng: 80.75, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Amarkantak (Source of Narmada)", district: "Anuppur", state: "Madhya Pradesh", country: "India", lat: 22.6733, lng: 81.7583, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Maheshwar (Ahilya Fort & Ghats)", district: "Khargone", state: "Madhya Pradesh", country: "India", lat: 22.1794, lng: 75.5861, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Sanchi (Great Stupa)", district: "Raisen", state: "Madhya Pradesh", country: "India", lat: 23.4794, lng: 77.7397, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  // --- UTTARAKHAND (Char Dham & Deva Bhoomi) ---
  { name: "Dehradun (Capital)", district: "Dehradun", state: "Uttarakhand", country: "India", lat: 30.3165, lng: 78.0322, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Haridwar (Hari ki Pauri & Ganga Aarti)", district: "Haridwar", state: "Uttarakhand", country: "India", lat: 29.9457, lng: 78.1642, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Rishikesh (Yoga Capital & Ganga)", district: "Dehradun", state: "Uttarakhand", country: "India", lat: 30.0869, lng: 78.2676, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Kedarnath (Jyotirlinga & Himalaya)", district: "Rudraprayag", state: "Uttarakhand", country: "India", lat: 30.7352, lng: 79.0669, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Badrinath (Badri Vishal Maha Kshetra)", district: "Chamoli", state: "Uttarakhand", country: "India", lat: 30.7433, lng: 79.4938, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Gangotri (Ganga Origin)", district: "Uttarkashi", state: "Uttarakhand", country: "India", lat: 30.9947, lng: 78.9398, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Yamunotri (Yamuna Origin)", district: "Uttarkashi", state: "Uttarakhand", country: "India", lat: 31.0142, lng: 78.46, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Joshimath (Jyotirmath - Shankaracharya)", district: "Chamoli", state: "Uttarakhand", country: "India", lat: 30.5567, lng: 79.5667, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Nainital", district: "Nainital", state: "Uttarakhand", country: "India", lat: 29.3919, lng: 79.4542, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Almora (Jageshwar Dham)", district: "Almora", state: "Uttarakhand", country: "India", lat: 29.5971, lng: 79.6591, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  // --- WEST BENGAL (Districts & Shakti Peethas) ---
  { name: "Kolkata (Kalighat Temple)", district: "Kolkata", state: "West Bengal", country: "India", lat: 22.5726, lng: 88.3639, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Dakshineswar (Bhavatarini Kali Mandir)", district: "North 24 Parganas", state: "West Bengal", country: "India", lat: 22.6558, lng: 88.3578, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Belur Math (Ramakrishna Mission)", district: "Howrah", state: "West Bengal", country: "India", lat: 22.6319, lng: 88.3542, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Mayapur (ISKCON World Headquarters)", district: "Nadia", state: "West Bengal", country: "India", lat: 23.425, lng: 88.39, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Navadvipa (Chaitanya Mahaprabhu Janmasthala)", district: "Nadia", state: "West Bengal", country: "India", lat: 23.4078, lng: 88.3667, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Tarapith (Maa Tara Shakti Peetha)", district: "Birbhum", state: "West Bengal", country: "India", lat: 24.1167, lng: 87.8, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Howrah", district: "Howrah", state: "West Bengal", country: "India", lat: 22.5958, lng: 88.2636, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Siliguri", district: "Darjeeling", state: "West Bengal", country: "India", lat: 26.7271, lng: 88.3953, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Darjeeling", district: "Darjeeling", state: "West Bengal", country: "India", lat: 27.036, lng: 88.2627, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  // --- ODISHA (Lord Jagannath & Sun Temple) ---
  { name: "Puri (Sri Jagannath Mahaprabhu Dham)", district: "Puri", state: "Odisha", country: "India", lat: 19.8135, lng: 85.8312, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Bhubaneswar (Lingaraj Temple)", district: "Khordha", state: "Odisha", country: "India", lat: 20.2961, lng: 85.8245, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Konark (Sun Temple)", district: "Puri", state: "Odisha", country: "India", lat: 19.8876, lng: 86.0945, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Cuttack", district: "Cuttack", state: "Odisha", country: "India", lat: 20.4625, lng: 85.8828, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Rourkela", district: "Sundargarh", state: "Odisha", country: "India", lat: 22.2604, lng: 84.8536, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  // --- BIHAR & JHARKHAND ---
  { name: "Patna (Pataliputra)", district: "Patna", state: "Bihar", country: "India", lat: 25.5941, lng: 85.1376, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Gaya (Vishnupad Temple & Pinda Daan)", district: "Gaya", state: "Bihar", country: "India", lat: 24.7914, lng: 85.0002, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Bodh Gaya (Mahabodhi Temple)", district: "Gaya", state: "Bihar", country: "India", lat: 24.6958, lng: 84.9914, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Nalanda (Ancient University)", district: "Nalanda", state: "Bihar", country: "India", lat: 25.1357, lng: 85.4439, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Rajgir (Vishwa Shanti Stupa)", district: "Nalanda", state: "Bihar", country: "India", lat: 25.03, lng: 85.42, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Deoghar (Baidyanath Jyotirlinga Dham)", district: "Deoghar", state: "Jharkhand", country: "India", lat: 24.4826, lng: 86.7001, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Ranchi", district: "Ranchi", state: "Jharkhand", country: "India", lat: 23.3441, lng: 85.3096, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Jamshedpur (Tatanagar)", district: "East Singhbhum", state: "Jharkhand", country: "India", lat: 22.8046, lng: 86.2029, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  // --- PUNJAB, HARYANA & DELHI NCR ---
  { name: "New Delhi (Connaught Place & India Gate)", district: "New Delhi", state: "Delhi NCR", country: "India", lat: 28.6139, lng: 77.209, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Amritsar (Sri Harmandir Sahib - Golden Temple)", district: "Amritsar", state: "Punjab", country: "India", lat: 31.634, lng: 74.8723, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Ludhiana", district: "Ludhiana", state: "Punjab", country: "India", lat: 30.901, lng: 75.8573, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Kurukshetra (Brahma Sarovar & Jyotisar)", district: "Kurukshetra", state: "Haryana", country: "India", lat: 29.9695, lng: 76.8783, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Gurugram (Gurgaon)", district: "Gurugram", state: "Haryana", country: "India", lat: 28.4595, lng: 77.0266, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Faridabad", district: "Faridabad", state: "Haryana", country: "India", lat: 28.4089, lng: 77.3178, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Chandigarh (City Beautiful)", district: "Chandigarh", state: "Chandigarh", country: "India", lat: 30.7333, lng: 76.7794, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  // --- HIMACHAL PRADESH, JAMMU & KASHMIR, LADAKH ---
  { name: "Shimla", district: "Shimla", state: "Himachal Pradesh", country: "India", lat: 31.1048, lng: 77.1734, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Dharamshala (Kangra Devi & McLeod Ganj)", district: "Kangra", state: "Himachal Pradesh", country: "India", lat: 32.219, lng: 76.3234, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Kullu (Valley of Gods)", district: "Kullu", state: "Himachal Pradesh", country: "India", lat: 31.9579, lng: 77.1095, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Manali (Hadimba Devi Temple)", district: "Kullu", state: "Himachal Pradesh", country: "India", lat: 32.2432, lng: 77.1892, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Mandi (Choti Kashi)", district: "Mandi", state: "Himachal Pradesh", country: "India", lat: 31.7087, lng: 76.9318, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "town" },
  { name: "Jammu (Raghunath Temple)", district: "Jammu", state: "Jammu and Kashmir", country: "India", lat: 32.7266, lng: 74.857, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Katra (Mata Vaishno Devi Shrine)", district: "Reasi", state: "Jammu and Kashmir", country: "India", lat: 32.9917, lng: 74.9317, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Srinagar (Dal Lake & Shankaracharya Temple)", district: "Srinagar", state: "Jammu and Kashmir", country: "India", lat: 34.0837, lng: 74.7973, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Leh (Ladakh)", district: "Leh", state: "Ladakh", country: "India", lat: 34.1526, lng: 77.5771, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  // --- ASSAM & NORTHEAST ---
  { name: "Guwahati (Maa Kamakhya Shakti Peetha)", district: "Kamrup Metropolitan", state: "Assam", country: "India", lat: 26.1445, lng: 91.7362, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "heritage" },
  { name: "Shillong", district: "East Khasi Hills", state: "Meghalaya", country: "India", lat: 25.5788, lng: 91.8933, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Agartala (Tripura Sundari)", district: "West Tripura", state: "Tripura", country: "India", lat: 23.8315, lng: 91.2868, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  // --- GOA & UNION TERRITORIES ---
  { name: "Panaji (Goa - Shantadurga & Mangeshi)", district: "North Goa", state: "Goa", country: "India", lat: 15.4909, lng: 73.8278, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Margao (South Goa)", district: "South Goa", state: "Goa", country: "India", lat: 15.2832, lng: 73.9862, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Puducherry (Pondicherry - Auroville)", district: "Puducherry", state: "Puducherry", country: "India", lat: 11.9416, lng: 79.8083, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" },
  { name: "Port Blair", district: "South Andaman", state: "Andaman and Nicobar Islands", country: "India", lat: 11.6234, lng: 92.7265, timezone: "Asia/Kolkata", tzOffsetHours: 5.5, category: "city" }
];

// src/utils/indiaLocations.ts
var POPULAR_INDIA_LOCATIONS = [
  // Karnataka (Comprehensive)
  { name: "Bengaluru Urban, Karnataka", district: "Bengaluru Urban", state: "Karnataka", country: "India", lat: 12.9716, lng: 77.5946, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Bengaluru Rural, Karnataka", district: "Bengaluru Rural", state: "Karnataka", country: "India", lat: 13.2385, lng: 77.7121, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Mysuru, Karnataka", district: "Mysuru", state: "Karnataka", country: "India", lat: 12.2958, lng: 76.6394, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Udupi, Karnataka", district: "Udupi", state: "Karnataka", country: "India", lat: 13.3409, lng: 74.7421, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Dakshina Kannada (Mangaluru), Karnataka", district: "Dakshina Kannada", state: "Karnataka", country: "India", lat: 12.9141, lng: 74.856, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Shivamogga (Shimoga), Karnataka", district: "Shivamogga", state: "Karnataka", country: "India", lat: 13.9299, lng: 75.5681, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Dharwad / Hubballi, Karnataka", district: "Dharwad", state: "Karnataka", country: "India", lat: 15.3647, lng: 75.124, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Belagavi (Belgaum), Karnataka", district: "Belagavi", state: "Karnataka", country: "India", lat: 15.8497, lng: 74.4977, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Hassan, Karnataka", district: "Hassan", state: "Karnataka", country: "India", lat: 13.0033, lng: 76.1004, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Mandya, Karnataka", district: "Mandya", state: "Karnataka", country: "India", lat: 12.5218, lng: 76.8951, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Tumakuru (Tumkur), Karnataka", district: "Tumakuru", state: "Karnataka", country: "India", lat: 13.3379, lng: 77.1173, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Ballari (Bellary), Karnataka", district: "Ballari", state: "Karnataka", country: "India", lat: 15.1394, lng: 76.9214, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Kalaburagi (Gulbarga), Karnataka", district: "Kalaburagi", state: "Karnataka", country: "India", lat: 17.3297, lng: 76.8343, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Uttara Kannada (Karwar/Gokarna), Karnataka", district: "Uttara Kannada", state: "Karnataka", country: "India", lat: 14.8135, lng: 74.1292, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Chikkamagaluru (Sringeri/Horanadu), Karnataka", district: "Chikkamagaluru", state: "Karnataka", country: "India", lat: 13.3161, lng: 75.772, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Kodagu (Madikeri), Karnataka", district: "Kodagu", state: "Karnataka", country: "India", lat: 12.4244, lng: 75.7382, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Vijayapura (Bijapur), Karnataka", district: "Vijayapura", state: "Karnataka", country: "India", lat: 16.8302, lng: 75.71, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Davanagere, Karnataka", district: "Davanagere", state: "Karnataka", country: "India", lat: 14.4644, lng: 75.9218, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Kolar, Karnataka", district: "Kolar", state: "Karnataka", country: "India", lat: 13.1358, lng: 78.134, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Chikkaballapura, Karnataka", district: "Chikkaballapura", state: "Karnataka", country: "India", lat: 13.4325, lng: 77.7275, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Bagalkote, Karnataka", district: "Bagalkote", state: "Karnataka", country: "India", lat: 16.1875, lng: 75.698, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Raichur, Karnataka", district: "Raichur", state: "Karnataka", country: "India", lat: 16.2076, lng: 77.3463, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Bidar, Karnataka", district: "Bidar", state: "Karnataka", country: "India", lat: 17.9104, lng: 77.5199, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Koppal, Karnataka", district: "Koppal", state: "Karnataka", country: "India", lat: 15.3486, lng: 76.1557, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Gadag, Karnataka", district: "Gadag", state: "Karnataka", country: "India", lat: 15.4167, lng: 75.6333, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Haveri, Karnataka", district: "Haveri", state: "Karnataka", country: "India", lat: 14.7958, lng: 75.3994, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Chitradurga, Karnataka", district: "Chitradurga", state: "Karnataka", country: "India", lat: 14.2251, lng: 76.398, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Chamarajanagar, Karnataka", district: "Chamarajanagar", state: "Karnataka", country: "India", lat: 11.9261, lng: 76.9437, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Ramanagara, Karnataka", district: "Ramanagara", state: "Karnataka", country: "India", lat: 12.715, lng: 77.281, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Yadgir, Karnataka", district: "Yadgir", state: "Karnataka", country: "India", lat: 16.7644, lng: 77.1378, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Vijayanagara (Hampi/Hospet), Karnataka", district: "Vijayanagara", state: "Karnataka", country: "India", lat: 15.2689, lng: 76.3909, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  // Maharashtra
  { name: "Mumbai, Maharashtra", district: "Mumbai City", state: "Maharashtra", country: "India", lat: 18.922, lng: 72.8347, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Pune, Maharashtra", district: "Pune", state: "Maharashtra", country: "India", lat: 18.5204, lng: 73.8567, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Nagpur, Maharashtra", district: "Nagpur", state: "Maharashtra", country: "India", lat: 21.1458, lng: 79.0882, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Nashik (Trimbakeshwar), Maharashtra", district: "Nashik", state: "Maharashtra", country: "India", lat: 19.9975, lng: 73.7898, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Kolhapur (Mahalakshmi), Maharashtra", district: "Kolhapur", state: "Maharashtra", country: "India", lat: 16.705, lng: 74.2433, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Thane, Maharashtra", district: "Thane", state: "Maharashtra", country: "India", lat: 19.2183, lng: 72.9781, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Chhatrapati Sambhajinagar (Aurangabad), Maharashtra", district: "Aurangabad", state: "Maharashtra", country: "India", lat: 19.8762, lng: 75.3433, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Solapur (Pandharpur), Maharashtra", district: "Solapur", state: "Maharashtra", country: "India", lat: 17.6599, lng: 75.9064, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  // Tamil Nadu
  { name: "Chennai, Tamil Nadu", district: "Chennai", state: "Tamil Nadu", country: "India", lat: 13.0827, lng: 80.2707, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Madurai (Meenakshi Temple), Tamil Nadu", district: "Madurai", state: "Tamil Nadu", country: "India", lat: 9.9252, lng: 78.1198, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Coimbatore, Tamil Nadu", district: "Coimbatore", state: "Tamil Nadu", country: "India", lat: 11.0168, lng: 76.9558, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Tiruchirappalli (Srirangam), Tamil Nadu", district: "Tiruchirappalli", state: "Tamil Nadu", country: "India", lat: 10.7905, lng: 78.7047, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Thanjavur (Brihadisvara), Tamil Nadu", district: "Thanjavur", state: "Tamil Nadu", country: "India", lat: 10.787, lng: 79.1378, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Kanchipuram, Tamil Nadu", district: "Kanchipuram", state: "Tamil Nadu", country: "India", lat: 12.8342, lng: 79.7036, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Rameswaram, Tamil Nadu", district: "Ramanathapuram", state: "Tamil Nadu", country: "India", lat: 9.2876, lng: 79.3129, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  // Andhra Pradesh & Telangana
  { name: "Tirupati (Sri Venkateshwara), Andhra Pradesh", district: "Tirupati", state: "Andhra Pradesh", country: "India", lat: 13.6288, lng: 79.4192, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Visakhapatnam, Andhra Pradesh", district: "Visakhapatnam", state: "Andhra Pradesh", country: "India", lat: 17.6868, lng: 83.2185, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Vijayawada, Andhra Pradesh", district: "Krishna", state: "Andhra Pradesh", country: "India", lat: 16.5062, lng: 80.648, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Hyderabad, Telangana", district: "Hyderabad", state: "Telangana", country: "India", lat: 17.385, lng: 78.4867, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Warangal, Telangana", district: "Warangal", state: "Telangana", country: "India", lat: 17.9689, lng: 79.5941, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  // Kerala
  { name: "Thiruvananthapuram (Padmanabhaswamy), Kerala", district: "Thiruvananthapuram", state: "Kerala", country: "India", lat: 8.5241, lng: 76.9366, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Kochi (Ernakulam), Kerala", district: "Ernakulam", state: "Kerala", country: "India", lat: 9.9312, lng: 76.2673, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Thrissur (Vadakkunnathan), Kerala", district: "Thrissur", state: "Kerala", country: "India", lat: 10.5276, lng: 76.2144, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Kozhikode, Kerala", district: "Kozhikode", state: "Kerala", country: "India", lat: 11.2588, lng: 75.7804, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  // North, West & East India
  { name: "New Delhi, NCR", district: "Central Delhi", state: "Delhi NCR", country: "India", lat: 28.6139, lng: 77.209, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Varanasi (Kashi), Uttar Pradesh", district: "Varanasi", state: "Uttar Pradesh", country: "India", lat: 25.3176, lng: 82.9739, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Ayodhya (Ram Mandir), Uttar Pradesh", district: "Ayodhya", state: "Uttar Pradesh", country: "India", lat: 26.7922, lng: 82.1998, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Mathura / Vrindavan, Uttar Pradesh", district: "Mathura", state: "Uttar Pradesh", country: "India", lat: 27.4924, lng: 77.6737, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Prayagraj (Triveni Sangam), Uttar Pradesh", district: "Prayagraj", state: "Uttar Pradesh", country: "India", lat: 25.4358, lng: 81.8463, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Lucknow, Uttar Pradesh", district: "Lucknow", state: "Uttar Pradesh", country: "India", lat: 26.8467, lng: 80.9462, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Ahmedabad, Gujarat", district: "Ahmedabad", state: "Gujarat", country: "India", lat: 23.0225, lng: 72.5714, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Dwarka, Gujarat", district: "Devbhoomi Dwarka", state: "Gujarat", country: "India", lat: 22.2442, lng: 68.9685, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Somnath, Gujarat", district: "Gir Somnath", state: "Gujarat", country: "India", lat: 20.888, lng: 70.4012, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Surat, Gujarat", district: "Surat", state: "Gujarat", country: "India", lat: 21.1702, lng: 72.8311, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Kolkata (Kalighat), West Bengal", district: "Kolkata", state: "West Bengal", country: "India", lat: 22.5726, lng: 88.3639, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Puri (Jagannath Temple), Odisha", district: "Puri", state: "Odisha", country: "India", lat: 19.8135, lng: 85.8312, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Bhubaneswar, Odisha", district: "Khordha", state: "Odisha", country: "India", lat: 20.2961, lng: 85.8245, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Jaipur, Rajasthan", district: "Jaipur", state: "Rajasthan", country: "India", lat: 26.9124, lng: 75.7873, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Amritsar (Golden Temple), Punjab", district: "Amritsar", state: "Punjab", country: "India", lat: 31.634, lng: 74.8723, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Haridwar / Rishikesh, Uttarakhand", district: "Haridwar", state: "Uttarakhand", country: "India", lat: 29.9457, lng: 78.1642, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Badrinath / Kedarnath, Uttarakhand", district: "Chamoli", state: "Uttarakhand", country: "India", lat: 30.7433, lng: 79.4938, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Guwahati (Kamakhya), Assam", district: "Kamrup Metropolitan", state: "Assam", country: "India", lat: 26.1445, lng: 91.7362, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Patna, Bihar", district: "Patna", state: "Bihar", country: "India", lat: 25.5941, lng: 85.1376, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Gaya (Vishnupad), Bihar", district: "Gaya", state: "Bihar", country: "India", lat: 24.7914, lng: 85.0002, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 },
  { name: "Panaji, Goa", district: "North Goa", state: "Goa", country: "India", lat: 15.4909, lng: 73.8278, timezone: "Asia/Kolkata", tzOffsetHours: 5.5 }
];
var WORLDWIDE_LOCATIONS = [
  { name: "New York, USA", state: "New York", country: "United States", lat: 40.7128, lng: -74.006, timezone: "America/New_York", tzOffsetHours: -4 },
  { name: "San Francisco / Bay Area, USA", state: "California", country: "United States", lat: 37.7749, lng: -122.4194, timezone: "America/Los_Angeles", tzOffsetHours: -7 },
  { name: "Dallas / Fort Worth, USA", state: "Texas", country: "United States", lat: 32.7767, lng: -96.797, timezone: "America/Chicago", tzOffsetHours: -5 },
  { name: "Chicago, USA", state: "Illinois", country: "United States", lat: 41.8781, lng: -87.6298, timezone: "America/Chicago", tzOffsetHours: -5 },
  { name: "London, UK", state: "England", country: "United Kingdom", lat: 51.5074, lng: -0.1278, timezone: "Europe/London", tzOffsetHours: 1 },
  { name: "Toronto, Canada", state: "Ontario", country: "Canada", lat: 43.6532, lng: -79.3832, timezone: "America/Toronto", tzOffsetHours: -4 },
  { name: "Vancouver, Canada", state: "British Columbia", country: "Canada", lat: 49.2827, lng: -123.1207, timezone: "America/Vancouver", tzOffsetHours: -7 },
  { name: "Sydney, Australia", state: "New South Wales", country: "Australia", lat: -33.8688, lng: 151.2093, timezone: "Australia/Sydney", tzOffsetHours: 10 },
  { name: "Melbourne, Australia", state: "Victoria", country: "Australia", lat: -37.8136, lng: 144.9631, timezone: "Australia/Melbourne", tzOffsetHours: 10 },
  { name: "Dubai, UAE", state: "Dubai", country: "United Arab Emirates", lat: 25.2048, lng: 55.2708, timezone: "Asia/Dubai", tzOffsetHours: 4 },
  { name: "Singapore", country: "Singapore", lat: 1.3521, lng: 103.8198, timezone: "Asia/Singapore", tzOffsetHours: 8 },
  { name: "Kuala Lumpur, Malaysia", country: "Malaysia", lat: 3.139, lng: 101.6869, timezone: "Asia/Kuala_Lumpur", tzOffsetHours: 8 },
  { name: "Frankfurt, Germany", state: "Hesse", country: "Germany", lat: 50.1109, lng: 8.6821, timezone: "Europe/Berlin", tzOffsetHours: 2 },
  { name: "Kathmandu, Nepal", country: "Nepal", lat: 27.7172, lng: 85.324, timezone: "Asia/Kathmandu", tzOffsetHours: 5.75 }
];
function getAllLocations() {
  const seen = /* @__PURE__ */ new Set();
  const combined = [];
  for (const item of [...ALL_INDIA_LOCATIONS, ...POPULAR_INDIA_LOCATIONS, ...WORLDWIDE_LOCATIONS]) {
    const key = `${item.name.toLowerCase()}_${item.state?.toLowerCase() || ""}`;
    if (!seen.has(key)) {
      seen.add(key);
      combined.push(item);
    }
  }
  return combined;
}

// src/utils/translations.ts
function getLocalizedOccupationTitle(type, lang = "en") {
  switch (type) {
    case "business":
      switch (lang) {
        case "kn":
          return "\u0CB5\u0CCD\u0CAF\u0CBE\u0CAA\u0CBE\u0CB0 / \u0CB5\u0CBE\u0CA3\u0CBF\u0C9C\u0CCD\u0CAF";
        case "hi":
          return "\u0935\u094D\u092F\u093E\u092A\u093E\u0930 \u090F\u0935\u0902 \u0935\u093E\u0923\u093F\u091C\u094D\u092F";
        case "ta":
          return "\u0BB5\u0BA3\u0BBF\u0B95\u0BAE\u0BCD & \u0BB5\u0BB0\u0BCD\u0BA4\u0BCD\u0BA4\u0B95\u0BAE\u0BCD";
        case "te":
          return "\u0C35\u0C4D\u0C2F\u0C3E\u0C2A\u0C3E\u0C30\u0C02 & \u0C35\u0C3E\u0C23\u0C3F\u0C1C\u0C4D\u0C2F\u0C02";
        case "ml":
          return "\u0D35\u0D4D\u0D2F\u0D3E\u0D2A\u0D3E\u0D30\u0D35\u0D41\u0D02 \u0D35\u0D3E\u0D23\u0D3F\u0D1C\u0D4D\u0D2F\u0D35\u0D41\u0D02";
        case "sa":
          return "\u0935\u093E\u0923\u093F\u091C\u094D\u092F\u0902 \u0935\u094D\u092F\u093E\u092A\u093E\u0930\u0936\u094D\u091A";
        default:
          return "Business & Commerce";
      }
    case "professional":
      switch (lang) {
        case "kn":
          return "\u0C90\u0C9F\u0CBF / \u0C95\u0CBE\u0CB0\u0CCD\u0CAA\u0CCA\u0CB0\u0CC7\u0C9F\u0CCD \u0CB5\u0CC3\u0CA4\u0CCD\u0CA4\u0CBF\u0CAA\u0CB0\u0CB0\u0CC1";
        case "hi":
          return "\u0906\u0908\u091F\u0940 / \u0915\u0949\u0930\u094D\u092A\u094B\u0930\u0947\u091F \u092A\u094D\u0930\u094B\u092B\u0947\u0936\u0928\u0932";
        case "ta":
          return "\u0B90\u0B9F\u0BBF / \u0B95\u0BBE\u0BB0\u0BCD\u0BAA\u0BCD\u0BAA\u0BB0\u0BC7\u0B9F\u0BCD \u0BA8\u0BBF\u0BAA\u0BC1\u0BA3\u0BB0\u0BCD";
        case "te":
          return "\u0C10\u0C1F\u0C40 / \u0C15\u0C3E\u0C30\u0C4D\u0C2A\u0C4A\u0C30\u0C47\u0C1F\u0C4D \u0C28\u0C3F\u0C2A\u0C41\u0C23\u0C41\u0C32\u0C41";
        case "ml":
          return "\u0D10\u0D1F\u0D3F / \u0D15\u0D4B\u0D7C\u0D2A\u0D4D\u0D2A\u0D31\u0D47\u0D31\u0D4D\u0D31\u0D4D \u0D2A\u0D4D\u0D30\u0D4A\u0D2B\u0D37\u0D23\u0D7D";
        case "sa":
          return "\u0915\u093E\u0930\u094D\u092A\u094B\u0930\u0947\u091F\u094D-\u092A\u094D\u0930\u094C\u0926\u094D\u092F\u094B\u0917\u093F\u0915\u0940\u0935\u0943\u0924\u094D\u0924\u093F\u0915\u0903";
        default:
          return "IT / Corporate Professional";
      }
    case "teacher":
      switch (lang) {
        case "kn":
          return "\u0CB6\u0CBF\u0C95\u0CCD\u0CB7\u0C95 / \u0C85\u0CA7\u0CCD\u0CAF\u0CBE\u0CAA\u0C95";
        case "hi":
          return "\u0936\u093F\u0915\u094D\u0937\u0915 / \u092A\u094D\u0930\u093E\u0927\u094D\u092F\u093E\u092A\u0915";
        case "ta":
          return "\u0B86\u0B9A\u0BBF\u0BB0\u0BBF\u0BAF\u0BB0\u0BCD / \u0BAA\u0BC7\u0BB0\u0BBE\u0B9A\u0BBF\u0BB0\u0BBF\u0BAF\u0BB0\u0BCD";
        case "te":
          return "\u0C09\u0C2A\u0C3E\u0C27\u0C4D\u0C2F\u0C3E\u0C2F\u0C41\u0C21\u0C41 / \u0C05\u0C27\u0C4D\u0C2F\u0C3E\u0C2A\u0C15\u0C41\u0C21\u0C41";
        case "ml":
          return "\u0D05\u0D27\u0D4D\u0D2F\u0D3E\u0D2A\u0D15\u0D7B / \u0D05\u0D27\u0D4D\u0D2F\u0D3E\u0D2A\u0D3F\u0D15";
        case "sa":
          return "\u0905\u0927\u094D\u092F\u093E\u092A\u0915\u0903 \u0906\u091A\u093E\u0930\u094D\u092F\u0903 \u0935\u093E";
        default:
          return "Teacher / Educator";
      }
    case "doctor":
      switch (lang) {
        case "kn":
          return "\u0CB5\u0CC8\u0CA6\u0CCD\u0CAF\u0CB0\u0CC1 / \u0C86\u0CB0\u0CCB\u0C97\u0CCD\u0CAF \u0CB8\u0CC7\u0CB5\u0CC6";
        case "hi":
          return "\u091A\u093F\u0915\u093F\u0924\u094D\u0938\u0915 / \u0938\u094D\u0935\u093E\u0938\u094D\u0925\u094D\u092F \u0938\u0947\u0935\u093E";
        case "ta":
          return "\u0BAE\u0BB0\u0BC1\u0BA4\u0BCD\u0BA4\u0BC1\u0BB5\u0BB0\u0BCD / \u0B9A\u0BC1\u0B95\u0BBE\u0BA4\u0BBE\u0BB0 \u0B9A\u0BC7\u0BB5\u0BC8";
        case "te":
          return "\u0C35\u0C48\u0C26\u0C4D\u0C2F\u0C41\u0C32\u0C41 / \u0C06\u0C30\u0C4B\u0C17\u0C4D\u0C2F \u0C38\u0C47\u0C35";
        case "ml":
          return "\u0D21\u0D4B\u0D15\u0D4D\u0D1F\u0D7C / \u0D06\u0D30\u0D4B\u0D17\u0D4D\u0D2F \u0D2A\u0D4D\u0D30\u0D35\u0D7C\u0D24\u0D4D\u0D24\u0D15\u0D7B";
        case "sa":
          return "\u091A\u093F\u0915\u093F\u0924\u094D\u0938\u0915\u0903 \u0935\u0948\u0926\u094D\u092F\u0903 \u0935\u093E";
        default:
          return "Doctor / Healthcare";
      }
    case "homemaker":
      switch (lang) {
        case "kn":
          return "\u0C97\u0CC3\u0CB9\u0CBF\u0CA3\u0CBF / \u0C95\u0CC1\u0C9F\u0CC1\u0C82\u0CAC \u0CA8\u0CBF\u0CB0\u0CCD\u0CB5\u0CB9\u0CA3\u0CC6";
        case "hi":
          return "\u0917\u0943\u0939\u093F\u0923\u0940 / \u0917\u0943\u0939\u0938\u094D\u0925";
        case "ta":
          return "\u0B87\u0BB2\u0BCD\u0BB2\u0BA4\u0BCD\u0BA4\u0BB0\u0B9A\u0BBF / \u0B95\u0BC1\u0B9F\u0BC1\u0BAE\u0BCD\u0BAA\u0BAA\u0BCD \u0BAA\u0BCA\u0BB1\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1";
        case "te":
          return "\u0C17\u0C43\u0C39\u0C3F\u0C23\u0C3F / \u0C15\u0C41\u0C1F\u0C41\u0C02\u0C2C \u0C28\u0C3F\u0C30\u0C4D\u0C35\u0C39\u0C23";
        case "ml":
          return "\u0D35\u0D40\u0D1F\u0D4D\u0D1F\u0D2E\u0D4D\u0D2E / \u0D15\u0D41\u0D1F\u0D41\u0D02\u0D2C\u0D28\u0D3E\u0D25";
        case "sa":
          return "\u0917\u0943\u0939\u093F\u0923\u0940 \u0917\u0943\u0939\u0938\u094D\u0925\u0936\u094D\u091A";
        default:
          return "Homemaker / Housewife";
      }
    case "other":
      switch (lang) {
        case "kn":
          return "\u0C87\u0CA4\u0CB0\u0CC6";
        case "hi":
          return "\u0905\u0928\u094D\u092F";
        case "ta":
          return "\u0BAE\u0BB1\u0BCD\u0BB1\u0BB5\u0BC8";
        case "te":
          return "\u0C07\u0C24\u0C30\u0C41\u0C32\u0C41";
        case "ml":
          return "\u0D2E\u0D31\u0D4D\u0D31\u0D41\u0D33\u0D4D\u0D33\u0D35";
        case "sa":
          return "\u0905\u0928\u094D\u092F\u0924\u094D";
        default:
          return "Other";
      }
    case "farmer":
      switch (lang) {
        case "kn":
          return "\u0C95\u0CC3\u0CB7\u0CBF / \u0CB0\u0CC8\u0CA4";
        case "hi":
          return "\u0915\u0943\u0937\u093F \u090F\u0935\u0902 \u0915\u093F\u0938\u093E\u0928";
        case "ta":
          return "\u0BB5\u0BBF\u0BB5\u0B9A\u0BBE\u0BAF\u0BAE\u0BCD & \u0B89\u0BB4\u0BB5\u0BB0\u0BCD";
        case "te":
          return "\u0C35\u0C4D\u0C2F\u0C35\u0C38\u0C3E\u0C2F\u0C02 & \u0C30\u0C48\u0C24\u0C41";
        case "ml":
          return "\u0D15\u0D43\u0D37\u0D3F\u0D2F\u0D41\u0D02 \u0D15\u0D7C\u0D37\u0D15\u0D28\u0D41\u0D02";
        case "sa":
          return "\u0915\u0943\u0937\u093F\u0903 \u0915\u0943\u0937\u0915\u0936\u094D\u091A";
        default:
          return "Agriculture & Farming";
      }
    case "priest":
      switch (lang) {
        case "kn":
          return "\u0CAA\u0CC1\u0CB0\u0CCB\u0CB9\u0CBF\u0CA4 / \u0C9C\u0CCD\u0CAF\u0CCB\u0CA4\u0CBF\u0CB7\u0CBF";
        case "hi":
          return "\u092A\u0941\u091C\u093E\u0930\u0940 \u090F\u0935\u0902 \u091C\u094D\u092F\u094B\u0924\u093F\u0937\u0940";
        case "ta":
          return "\u0B85\u0BB0\u0BCD\u0B9A\u0BCD\u0B9A\u0B95\u0BB0\u0BCD & \u0B9C\u0BCB\u0BA4\u0BBF\u0B9F\u0BB0\u0BCD";
        case "te":
          return "\u0C2A\u0C41\u0C30\u0C4B\u0C39\u0C3F\u0C24\u0C41\u0C21\u0C41 & \u0C1C\u0C4D\u0C2F\u0C4B\u0C24\u0C3F\u0C37\u0C4D\u0C2F\u0C41\u0C21\u0C41";
        case "ml":
          return "\u0D2A\u0D42\u0D1C\u0D3E\u0D30\u0D3F\u0D2F\u0D41\u0D02 \u0D1C\u0D4D\u0D2F\u0D4B\u0D24\u0D4D\u0D38\u0D4D\u0D2F\u0D28\u0D41\u0D02";
        case "sa":
          return "\u092A\u0941\u0930\u094B\u0939\u093F\u0924\u0903 \u091C\u094D\u092F\u094B\u0924\u093F\u0930\u094D\u0935\u093F\u0926\u094D \u0935\u093E";
        default:
          return "Priest & Astrologer";
      }
    case "elder":
      switch (lang) {
        case "kn":
          return "\u0CB9\u0CBF\u0CB0\u0CBF\u0CAF\u0CB0\u0CC1 / \u0C97\u0CC3\u0CB9\u0CB8\u0CCD\u0CA5\u0CB0\u0CC1";
        case "hi":
          return "\u0935\u0930\u093F\u0937\u094D\u0920 \u092D\u0915\u094D\u0924 \u090F\u0935\u0902 \u0917\u0943\u0939\u0938\u094D\u0925";
        case "ta":
          return "\u0BAE\u0BC1\u0BA4\u0BBF\u0BAF\u0BB5\u0BB0\u0BCD & \u0B87\u0BB2\u0BCD\u0BB2\u0BA4\u0BCD\u0BA4\u0BB0\u0B9A\u0BBF";
        case "te":
          return "\u0C2A\u0C46\u0C26\u0C4D\u0C26\u0C32\u0C41 & \u0C17\u0C43\u0C39\u0C38\u0C4D\u0C25\u0C41\u0C32\u0C41";
        case "ml":
          return "\u0D2E\u0D41\u0D24\u0D3F\u0D7C\u0D28\u0D4D\u0D28 \u0D2D\u0D15\u0D4D\u0D24\u0D30\u0D41\u0D02 \u0D35\u0D40\u0D1F\u0D4D\u0D1F\u0D2E\u0D4D\u0D2E\u0D2E\u0D3E\u0D30\u0D41\u0D02";
        case "sa":
          return "\u091C\u094D\u092F\u0947\u0937\u094D\u0920\u093E\u0903 \u0917\u0943\u0939\u0938\u094D\u0925\u093E\u0936\u094D\u091A";
        default:
          return "Elder Devotee & Homemaker";
      }
    case "student":
      switch (lang) {
        case "kn":
          return "\u0CB5\u0CBF\u0CA6\u0CCD\u0CAF\u0CBE\u0CB0\u0CCD\u0CA5\u0CBF / \u0CB6\u0CC8\u0C95\u0CCD\u0CB7\u0CA3\u0CBF\u0C95";
        case "hi":
          return "\u0935\u093F\u0926\u094D\u092F\u093E\u0930\u094D\u0925\u0940 / \u0936\u0948\u0915\u094D\u0937\u0923\u093F\u0915";
        case "ta":
          return "\u0BAE\u0BBE\u0BA3\u0BB5\u0BB0\u0BCD / \u0B95\u0BB2\u0BCD\u0BB5\u0BBF";
        case "te":
          return "\u0C35\u0C3F\u0C26\u0C4D\u0C2F\u0C3E\u0C30\u0C4D\u0C25\u0C3F / \u0C35\u0C3F\u0C26\u0C4D\u0C2F\u0C3E\u0C35\u0C47\u0C24\u0C4D\u0C24";
        case "ml":
          return "\u0D35\u0D3F\u0D26\u0D4D\u0D2F\u0D3E\u0D7C\u0D24\u0D4D\u0D25\u0D3F / \u0D05\u0D15\u0D4D\u0D15\u0D3E\u0D26\u0D2E\u0D3F\u0D15\u0D4D";
        case "sa":
          return "\u0935\u093F\u0926\u094D\u092F\u093E\u0930\u094D\u0925\u0940 \u0905\u0927\u094D\u092F\u092F\u0928\u092E\u094D \u091A";
        default:
          return "Student / Academic";
      }
    case "marriage":
      switch (lang) {
        case "kn":
          return "\u0CB5\u0CBF\u0CB5\u0CBE\u0CB9 \u0CAF\u0CCB\u0C9C\u0CA8\u0CC6";
        case "hi":
          return "\u0935\u093F\u0935\u093E\u0939 \u092F\u094B\u091C\u0928\u093E";
        case "ta":
          return "\u0BA4\u0BBF\u0BB0\u0BC1\u0BAE\u0BA3 \u0BA4\u0BBF\u0B9F\u0BCD\u0B9F\u0BAE\u0BCD";
        case "te":
          return "\u0C35\u0C3F\u0C35\u0C3E\u0C39 \u0C2A\u0C4D\u0C30\u0C23\u0C3E\u0C33\u0C3F\u0C15";
        case "ml":
          return "\u0D35\u0D3F\u0D35\u0D3E\u0D39 \u0D06\u0D38\u0D42\u0D24\u0D4D\u0D30\u0D23\u0D02";
        case "sa":
          return "\u0935\u093F\u0935\u093E\u0939\u0938\u0902\u0938\u094D\u0915\u093E\u0930\u092F\u094B\u091C\u0928\u093E";
        default:
          return "Marriage & Matrimony Planning";
      }
    default:
      return type;
  }
}

// src/utils/personalizedRecommendations.ts
var NAKSHATRA_NAMES = [
  "Ashwini",
  "Bharani",
  "Krittika",
  "Rohini",
  "Mrigashira",
  "Ardra",
  "Punarvasu",
  "Pushya",
  "Ashlesha",
  "Magha",
  "Purva Phalguni",
  "Uttara Phalguni",
  "Hasta",
  "Chitra",
  "Swati",
  "Vishakha",
  "Anuradha",
  "Jyeshtha",
  "Mula",
  "Purva Ashadha",
  "Uttara Ashadha",
  "Shravana",
  "Dhanishta",
  "Shatabhisha",
  "Purva Bhadrapada",
  "Uttara Bhadrapada",
  "Revati"
];
var RASHI_NAMES = [
  "Mesha (Aries)",
  "Vrishabha (Taurus)",
  "Mithuna (Gemini)",
  "Karka (Cancer)",
  "Simha (Leo)",
  "Kanya (Virgo)",
  "Tula (Libra)",
  "Vrishchika (Scorpio)",
  "Dhanu (Sagittarius)",
  "Makara (Capricorn)",
  "Kumbha (Aquarius)",
  "Meena (Pisces)"
];
var TARA_BALA_MAP = {
  1: {
    name: "Janma Tara",
    kannadaName: "\u0C9C\u0CA8\u0CCD\u0CAE \u0CA4\u0CBE\u0CB0\u0CC6",
    nature: "Madhyama (Moderate)",
    isAuspicious: true,
    meaning: "Reflective, self-care, inward focus. Suitable for routine work and contemplation.",
    remedy: "Offer water to Surya at sunrise and maintain calm speech."
  },
  2: {
    name: "Sampat Tara",
    kannadaName: "\u0CB8\u0C82\u0CAA\u0CA4\u0CCD \u0CA4\u0CBE\u0CB0\u0CC6",
    nature: "Uttama (Highly Auspicious)",
    isAuspicious: true,
    meaning: "Brings wealth, financial growth, fruitful negotiations, and prosperity."
  },
  3: {
    name: "Vipat Tara",
    kannadaName: "\u0CB5\u0CBF\u0CAA\u0CA4\u0CCD \u0CA4\u0CBE\u0CB0\u0CC6",
    nature: "Ashubha (Caution/Remedy)",
    isAuspicious: false,
    meaning: "Prone to delays, misunderstandings, or minor obstacles. Avoid risky investments.",
    remedy: "Recite Hanuman Chalisa or Durga Suktam before commencing new work."
  },
  4: {
    name: "Kshema Tara",
    kannadaName: "\u0C95\u0CCD\u0CB7\u0CC7\u0CAE \u0CA4\u0CBE\u0CB0\u0CC6",
    nature: "Uttama (Highly Auspicious)",
    isAuspicious: true,
    meaning: "Ensures wellbeing, safe travel, domestic peace, and emotional comfort."
  },
  5: {
    name: "Pratyak Tara",
    kannadaName: "\u0CAA\u0CCD\u0CB0\u0CA4\u0CCD\u0CAF\u0C95\u0CCD \u0CA4\u0CBE\u0CB0\u0CC6",
    nature: "Ashubha (Caution/Remedy)",
    isAuspicious: false,
    meaning: "Unexpected friction or opposition in discussions. Keep calm and avoid arguments.",
    remedy: "Light a sesame oil or ghee lamp and chant Om Namah Shivaya."
  },
  6: {
    name: "Sadhaka Tara",
    kannadaName: "\u0CB8\u0CBE\u0CA7\u0C95 \u0CA4\u0CBE\u0CB0\u0CC6",
    nature: "Uttama (Highly Auspicious)",
    isAuspicious: true,
    meaning: "Accomplishment of goals, fruitful contracts, exams, and spiritual success."
  },
  7: {
    name: "Naidhana Tara",
    kannadaName: "\u0CA8\u0CC8\u0CA7\u0CA8 \u0CA4\u0CBE\u0CB0\u0CC6 (\u0CB5\u0CA7 \u0CA4\u0CBE\u0CB0\u0CC6)",
    nature: "Ashubha (Caution/Remedy)",
    isAuspicious: false,
    meaning: "Inauspicious for starting major undertakings, ceremonies, or travels.",
    remedy: "Observe quiet prayer, avoid signing contracts, chant Maha Mrityunjaya Mantra."
  },
  8: {
    name: "Mitra Tara",
    kannadaName: "\u0CAE\u0CBF\u0CA4\u0CCD\u0CB0 \u0CA4\u0CBE\u0CB0\u0CC6",
    nature: "Uttama (Highly Auspicious)",
    isAuspicious: true,
    meaning: "Friendly support, social harmony, joy with colleagues, favorable meetings."
  },
  9: {
    name: "Parama Mitra Tara",
    kannadaName: "\u0CAA\u0CB0\u0CAE \u0CAE\u0CBF\u0CA4\u0CCD\u0CB0 \u0CA4\u0CBE\u0CB0\u0CC6",
    nature: "Uttama (Highly Auspicious)",
    isAuspicious: true,
    meaning: "Supreme celestial friendship and divine blessings. Best for vital milestones."
  }
};
function calculateTaraBala(userNakshatra, transitNakshatra) {
  if (!userNakshatra || !transitNakshatra) return null;
  const userIdx = NAKSHATRA_NAMES.findIndex((n) => n.toLowerCase().includes(userNakshatra.toLowerCase()) || userNakshatra.toLowerCase().includes(n.toLowerCase()));
  const transitIdx = NAKSHATRA_NAMES.findIndex((n) => n.toLowerCase().includes(transitNakshatra.toLowerCase()) || transitNakshatra.toLowerCase().includes(n.toLowerCase()));
  if (userIdx === -1 || transitIdx === -1) return null;
  const diff = (transitIdx - userIdx + 27) % 27 + 1;
  const taraNum = (diff - 1) % 9 + 1;
  const info = TARA_BALA_MAP[taraNum];
  return {
    balaNumber: taraNum,
    name: info.name,
    kannadaName: info.kannadaName,
    nature: info.nature,
    isAuspicious: info.isAuspicious,
    meaning: info.meaning,
    remedy: info.remedy
  };
}
function calculateChandraBala(userRashi, transitMoonSign) {
  if (!userRashi || !transitMoonSign) return null;
  const userIdx = RASHI_NAMES.findIndex((r) => r.toLowerCase().includes(userRashi.toLowerCase()) || userRashi.toLowerCase().includes(r.split(" ")[0].toLowerCase()));
  const transitIdx = RASHI_NAMES.findIndex((r) => r.toLowerCase().includes(transitMoonSign.toLowerCase()) || transitMoonSign.toLowerCase().includes(r.split(" ")[0].toLowerCase()));
  if (userIdx === -1 || transitIdx === -1) return null;
  const house = (transitIdx - userIdx + 12) % 12 + 1;
  const isChandrashtama = house === 8;
  const isFavorable = [1, 3, 6, 7, 10, 11].includes(house);
  return {
    houseNumber: house,
    isChandrashtama,
    nature: isChandrashtama ? "Ashubha" : isFavorable ? "Uttama" : "Madhyama",
    description: isChandrashtama ? "Chandrashtama (Moon transiting 8th house from natal Moon). Mind may experience mood swings or fatigue. Avoid initiating contentious discussions or taking loans." : isFavorable ? `Transit Moon in ${house}th house bestows mental clarity, courage, and favorable results for your efforts.` : `Transit Moon in ${house}th house is neutral. Maintain measured pace and steady focus.`,
    remedy: isChandrashtama ? "Chant Om Som Somaya Namaha or offer raw milk/bilva to Shiva Linga to calm mental restlessness." : void 0
  };
}

// src/utils/panchangaEngine.ts
function getRegionalTradition(location, state, district) {
  const haystack = `${location || ""} ${district || ""} ${state || ""}`.toLowerCase();
  if (/mangalur|mangalore|udupi|dakshina kannada|tulunadu|tulu|karavali|kundapura|karkala|puttur|bantwal|mulki|kaup|manipal|kollur|subrahmanya|dharmasthala|uttara kannada|karwar|gokarna|kasaragod/.test(
    haystack
  )) {
    return {
      key: "coastal_karnataka",
      badgeLabel: "Coastal Karnataka Tradition",
      calendarSystem: "Amavasyanta \xB7 Tulu & Karavali Panchanga",
      shortTag: "Tulu / Karavali",
      highlightNote: "Following Karavali Amavasyanta observances including Udupi Krishna Matha paryaya vratas, Nagara Panchami, and Subrahmanya Shashti.",
      presets: [
        {
          title: "Nagara Panchami (Karavali)",
          category: "festival",
          tithi: "Shukla Panchami",
          daysAhead: 2,
          notes: "Traditional Tulu Nadu offering of milk, tender coconut & turmeric arati to Nagaraja shrines.",
          regionTag: "Coastal Karnataka"
        },
        {
          title: "Udupi Sri Krishna Janmashtami (Vittal Pindi)",
          category: "festival",
          tithi: "Krishna Ashtami",
          daysAhead: 6,
          notes: "Midnight Arghya at Udupi Krishna Matha followed by Mosaru Kudike / Vittal Pindi Utsava.",
          regionTag: "Udupi"
        },
        {
          title: "Bisu Parba / Kambala Heritage Observance",
          category: "festival",
          tithi: "Mesha Sankranti",
          daysAhead: 11,
          notes: "Sacred Tulu New Year Bisu Kani darshan with harvest fruits, paddy & lamps.",
          regionTag: "Tulu Nadu"
        },
        {
          title: "Kollur Mookambika Navaratri & Vidyarambha",
          category: "festival",
          tithi: "Shukla Navami",
          daysAhead: 17,
          notes: "Devi Chandika Homa and auspicious Aksharabhyasa initiation at Kollur Kshetra.",
          regionTag: "Kollur"
        },
        {
          title: "Subrahmanya Shashti (Kukke Kshetra)",
          category: "vrat",
          tithi: "Shukla Shashthi",
          daysAhead: 24,
          notes: "Sacred fasting and Skanda / Naga Aradhana in coastal & Dakshina Kannada temples.",
          regionTag: "Kukke"
        },
        {
          title: "Deepavali Balipadyami & Tulasi Puja",
          category: "festival",
          tithi: "Shukla Pratipada",
          daysAhead: 31,
          notes: "Gopuja, Bali Indra welcome at Tulasi Katte, and lighting Deepavali oil lamps.",
          regionTag: "Karavali"
        }
      ]
    };
  }
  if (/maharashtra|mumbai|pune|nagpur|nashik|aurangabad|solapur|kolhapur|pandharpur|thane|navi mumbai|satara|sangli|konkan|ratnagiri|raigad|jalgaon|amravati/.test(
    haystack
  )) {
    return {
      key: "maharashtra",
      badgeLabel: "Maharashtra Tradition",
      calendarSystem: "Amavasyanta \xB7 Shalivahana Shaka",
      shortTag: "Marathi Shaka",
      highlightNote: "Following Maharashtra Amavasyanta calendar with Pandharpur Wari Ekadashi, Ganeshotsav, Gudi Padwa & Kojagiri observances.",
      presets: [
        {
          title: "Ashadhi / Kartiki Ekadashi (Pandharpur Wari)",
          category: "vrat",
          tithi: "Shukla Ekadashi",
          daysAhead: 1,
          notes: "Vitthala-Rakhumai sankirtan, Tulasi archana, and upavasa aligned with Pandharpur Wari.",
          regionTag: "Maharashtra"
        },
        {
          title: "Ganesh Chaturthi & Anant Chaturdashi",
          category: "festival",
          tithi: "Shukla Chaturthi",
          daysAhead: 5,
          notes: "Sarvajanik & Griha Ganapati Sthapana with 21 Durva, Ukadiche Modak & Atharvashirsha.",
          regionTag: "Maharashtra"
        },
        {
          title: "Gudi Padwa (Shalivahana Shaka Samvat)",
          category: "festival",
          tithi: "Shukla Pratipada",
          daysAhead: 11,
          notes: "Raise auspicious Gudi banner at sunrise with neem-jaggery prasadam; Sade-Tin Muhurta day.",
          regionTag: "Maharashtra"
        },
        {
          title: "Narali Purnima & Shravan Somvar",
          category: "festival",
          tithi: "Purnima",
          daysAhead: 16,
          notes: "Offering ceremonial coconut to Varuna (Sea) along Konkan/Mumbai coast and Shiva Rudrabhishek.",
          regionTag: "Konkan / Mumbai"
        },
        {
          title: "Hartalika Teej & Kojagiri Purnima",
          category: "vrat",
          tithi: "Shukla Tritiya",
          daysAhead: 22,
          notes: "Parvati-Shiva clay puja on Hartalika and moonlit Masala Milk offering on Kojagiri.",
          regionTag: "Maharashtra"
        },
        {
          title: "Makar Sankranti (Haldi-Kumkum & Tilgul)",
          category: "festival",
          tithi: "Uttarayana Sankranti",
          daysAhead: 29,
          notes: 'Tilgul vata ("Tilgul ghya, god god bola") and traditional Haldi-Kumkum gatherings.',
          regionTag: "Maharashtra"
        }
      ]
    };
  }
  if (/tamil\s*nadu|tamilnadu|chennai|madurai|coimbatore|trichy|tiruchirappalli|thanjavur|tanjavur|kanchipuram|rameswaram|salem|vellore|tirunelveli|chidambaram|kumbakonam|erode|tiruppur/.test(
    haystack
  )) {
    return {
      key: "tamil_nadu",
      badgeLabel: "Tamil Nadu Tradition",
      calendarSystem: "Surya Siddhanta \xB7 Thirukkanidha / Vakya Panchangam",
      shortTag: "Tamil Panchangam",
      highlightNote: "Aligned with Tamil Solar Masam observances: Thai Pongal, Puthandu, Thaipusam, Panguni Uthiram, Karthigai Deepam & Vaikuntha Ekadashi.",
      presets: [
        {
          title: "Vaikuntha Ekadashi & Pradosham Vratam",
          category: "vrat",
          tithi: "Shukla Ekadashi",
          daysAhead: 1,
          notes: "Paramapada Vasal (Sorga Vasal) darshan & Naalayira Divya Prabandham parayanam.",
          regionTag: "Tamil Nadu"
        },
        {
          title: "Thai Pongal & Mattu Pongal",
          category: "festival",
          tithi: "Makara Sankranti",
          daysAhead: 6,
          notes: "Sun worship with newly harvested Ven/Sakkarai Pongal in earthen pot & sugarcane kolam.",
          regionTag: "Tamil Nadu"
        },
        {
          title: "Puthandu (Tamil New Year) & Panguni Uthiram",
          category: "festival",
          tithi: "Mesha Sankranti",
          daysAhead: 12,
          notes: "Chithirai Kani & Mangala Pachadi with sweet, sour, and bitter tastes; temple Kalyana Utsavam.",
          regionTag: "Tamil Nadu"
        },
        {
          title: "Thaipusam (Murugan Kavadi Vratam)",
          category: "vrat",
          tithi: "Purnima",
          daysAhead: 18,
          notes: "Lord Murugan Milk Abhishekam, Vel Puja & Thiruppugazh chanting across Arupadai Veedu.",
          regionTag: "Tamil Nadu"
        },
        {
          title: "Aadi Perukku & Varalakshmi Vratham",
          category: "festival",
          tithi: "Shukla Ashtami",
          daysAhead: 24,
          notes: "Gratitude worship along Kaveri riverbanks and Devi Lakshmi Kalasha Sthapana.",
          regionTag: "Tamil Nadu"
        },
        {
          title: "Karthigai Deepam (Tiruvannamalai)",
          category: "festival",
          tithi: "Kartika Purnima",
          daysAhead: 30,
          notes: "Lighting Agal Vilakku oil lamps across homes coinciding with Arunachaleswarar Maha Deepam.",
          regionTag: "Tamil Nadu"
        }
      ]
    };
  }
  if (/kerala|kochi|cochin|ernakulam|thiruvananthapuram|trivandrum|kozhikode|calicut|thrissur|guruvayur|sabarimala|kottayam|palakkad|kannur|kollam|alappuzha|alleppey|malappuram|pathanamthitta/.test(
    haystack
  )) {
    return {
      key: "kerala",
      badgeLabel: "Kerala Tradition",
      calendarSystem: "Kollam Era \xB7 Malayalam Varsham (Surya Siddhanta)",
      shortTag: "Malayalam Varsham",
      highlightNote: "Following Kerala Kollam Era (Malayalam Varsham) observances: Vishu, Onam, Mandalakala, Makaravilakku, Attukal Pongala & Aluva Shivaratri.",
      presets: [
        {
          title: "Mandalakala & Makaravilakku (Sabarimala)",
          category: "vrat",
          tithi: "Makara Sankranti",
          daysAhead: 2,
          notes: "41-day Vratham, Irumudi Kettu preparation, Neyyabhishekam & Ayyappa Harivarasanam.",
          regionTag: "Kerala"
        },
        {
          title: "Vishu Kani (Medam 1 New Year)",
          category: "festival",
          tithi: "Mesha Sankranti",
          daysAhead: 7,
          notes: "Arrange Konnapoo, golden mirror, Uruli & Sri Krishna vigraham for dawn Vishukkani & Vishukkaineettam.",
          regionTag: "Kerala"
        },
        {
          title: "Thiruvonam (Onam Mahotsavam)",
          category: "festival",
          tithi: "Shravana Nakshatra",
          daysAhead: 14,
          notes: "Athappookkalam floral carpet, Onakkodi & Maha Sadya welcoming Vamana and Mahabali.",
          regionTag: "Kerala"
        },
        {
          title: "Attukal Pongala & Devi Aradhana",
          category: "festival",
          tithi: "Kumbha Purnima",
          daysAhead: 20,
          notes: "Sacred clay-pot Pongala offering of jaggery rice to Attukal Bhagavathy Amman.",
          regionTag: "Kerala"
        },
        {
          title: "Maha Shivaratri (Aluva Manappuram)",
          category: "vrat",
          tithi: "Krishna Chaturdashi",
          daysAhead: 25,
          notes: "Night-long Shiva Panchakshari vigil followed by morning Vavu Bali Pitrutarpan.",
          regionTag: "Kerala"
        },
        {
          title: "Karkidakam Ramayana Masam Parayanam",
          category: "family_ritual",
          tithi: "Karkidaka Sankranti",
          daysAhead: 30,
          notes: "Evening Adhyatma Ramayanam recitation with Nilavilakku lamp & Karkidaka Kanji.",
          regionTag: "Kerala"
        }
      ]
    };
  }
  if (/delhi|uttar pradesh|\bup\b|varanasi|kashi|lucknow|ayodhya|mathura|vrindavan|prayagraj|agra|kanpur|rajasthan|jaipur|udaipur|jodhpur|gujarat|ahmedabad|surat|vadodara|dwarka|somnath|bihar|patna|madhya pradesh|bhopal|indore|ujjain|punjab|amritsar|chandigarh|haryana|uttarakhand|haridwar|rishikesh|noida|gurgaon|gurugram/.test(
    haystack
  )) {
    return {
      key: "north_india",
      badgeLabel: "North India Tradition",
      calendarSystem: "Purnimanta \xB7 Vikram Samvat Panchang",
      shortTag: "Vikram Samvat",
      highlightNote: "Following Purnimanta Vikram Samvat observances including Karwa Chauth, Chhath Puja, Sharad Purnima, Govardhan Puja, Bhai Dooj & Holika Dahan.",
      presets: [
        {
          title: "Karwa Chauth Vrat",
          category: "vrat",
          tithi: "Krishna Chaturthi",
          daysAhead: 2,
          notes: "Nirjala fast from Sargi until Chandrodaya (Moonrise) Arghya through Channi.",
          regionTag: "North India"
        },
        {
          title: "Sharad Purnima (Kojagari Kheer)",
          category: "festival",
          tithi: "Purnima",
          daysAhead: 6,
          notes: "Place saffron milk kheer under full-moon rays for Amrit Siddhi Yoga & Lakshmi Pujan.",
          regionTag: "North India"
        },
        {
          title: "Chhath Puja (Surya Shashthi Vrat)",
          category: "vrat",
          tithi: "Shukla Shashthi",
          daysAhead: 13,
          notes: "Kharna, Sandhya Arghya & Usha Arghya to Lord Surya & Chhathi Maiya with Thekua.",
          regionTag: "UP / Bihar / Delhi"
        },
        {
          title: "Navratri Garba & Durga Ashtami",
          category: "festival",
          tithi: "Shukla Ashtami",
          daysAhead: 18,
          notes: "Kalash Sthapana, Garba Deepa worship & Kanya Pujan on Maha Ashtami.",
          regionTag: "Gujarat / North India"
        },
        {
          title: "Govardhan Puja & Bhai Dooj",
          category: "festival",
          tithi: "Shukla Pratipada",
          daysAhead: 24,
          notes: "Annakoot 56-Bhog Govardhan Pujan followed by Yama Dwitiya Bhai Dooj tilak.",
          regionTag: "North India"
        },
        {
          title: "Holika Dahan & Rangwali Holi",
          category: "festival",
          tithi: "Phalguna Purnima",
          daysAhead: 30,
          notes: "Auspicious Bhadra-free Holika Dahan Pradosha window & Phagun utsav.",
          regionTag: "North India"
        }
      ]
    };
  }
  if (/karnataka|bengaluru|bangalore|mysuru|mysore|hubballi|hubli|dharwad|belagavi|tumakuru|shivamogga|hassan|mandya|kolar|chikkamagaluru|kalaburagi|ballari|davangere/.test(
    haystack
  )) {
    return {
      key: "karnataka_general",
      badgeLabel: "Karnataka Amavasyanta Tradition",
      calendarSystem: "Amavasyanta \xB7 Shalivahana Shaka",
      shortTag: "Karnataka Shaka",
      highlightNote: "Following Karnataka Amavasyanta Panchanga with Ekadashi, Swarna Gowri-Ganesha, Mysuru Dasara & Deepavali Balipadyami.",
      presets: [
        {
          title: "Ekadashi Vrata Sankalpa",
          category: "vrat",
          tithi: "Shukla Ekadashi",
          daysAhead: 1,
          notes: "Observe fasting from sunrise, recite Vishnu Sahasranama, and perform Dwadashi Parana.",
          regionTag: "Karnataka"
        },
        {
          title: "Pradosham Shiva Abhishekam",
          category: "vrat",
          tithi: "Trayodashi",
          daysAhead: 3,
          notes: "Offer Bilva leaves and Panchamrita for Sandhya Pradosha Nandi & Shiva worship.",
          regionTag: "Karnataka"
        },
        {
          title: "Vijaya Dashami (Mysuru Dasara / Vidyarambha)",
          category: "festival",
          tithi: "Shukla Dashami",
          daysAhead: 12,
          notes: "Ayudha Puja, Banni (Shami) patra exchange, and auspicious Vijayadashami learning.",
          regionTag: "Karnataka"
        },
        {
          title: "Swarna Gowri & Ganesha Chaturthi",
          category: "festival",
          tithi: "Shukla Chaturthi",
          daysAhead: 17,
          notes: "Gowri Bagina & clay Ganesha Pratishthapana with Modak & Ellu-Bella.",
          regionTag: "Karnataka"
        },
        {
          title: "Deepavali Balipadyami & Lakshmi Puja",
          category: "festival",
          tithi: "Amavasya",
          daysAhead: 25,
          notes: "Lakshmi Kubera Pujan, Naraka Chaturdashi Abhyanga Snana & Balipadyami.",
          regionTag: "Karnataka"
        },
        {
          title: "Makar Sankranti (Ellu-Bella & Suggi)",
          category: "festival",
          tithi: "Makara Sankranti",
          daysAhead: 32,
          notes: 'Sharing Ellu-Bella ("Ellu bella thindu olle mathadi") and auspicious Uttarayana Punyakala.',
          regionTag: "Karnataka"
        }
      ]
    };
  }
  return {
    key: "vedic_general",
    badgeLabel: "General Vedic Tradition",
    calendarSystem: "Drik Ganita \xB7 Vedic Panchanga",
    shortTag: "Vedic Drik",
    highlightNote: "Pan-Indian Drik Ganita Panchanga observances for Ekadashi, Pradosham, Chaturthi & Purnima.",
    presets: [
      {
        title: "Ekadashi Vrata Sankalpa",
        category: "vrat",
        tithi: "Shukla Ekadashi",
        daysAhead: 1,
        notes: "Sacred 1-Day Prior Alert: Observe fasting from sunrise and recite Vishnu Sahasranama."
      },
      {
        title: "Pradosham Shiva Abhishekam",
        category: "vrat",
        tithi: "Trayodashi",
        daysAhead: 3,
        notes: "Sacred 3-Days Prior Alert: Prepare Bilva leaves and panchamrita for twilight Shiva puja."
      },
      {
        title: "Vijaya Dashami (Dussehra)",
        category: "festival",
        tithi: "Shukla Dashami",
        daysAhead: 12,
        notes: "Auspicious for beginning new ventures, vehicle puja, and learning."
      },
      {
        title: "Sharad Purnima",
        category: "festival",
        tithi: "Purnima",
        daysAhead: 17,
        notes: "Night under moonlight; preparing kheer prasadam; Chandra worship."
      },
      {
        title: "Dhanteras (Dhanatrayodashi)",
        category: "business_deal",
        tithi: "Krishna Trayodashi",
        daysAhead: 30,
        notes: "Kubera & Dhanvantari puja; supreme window for purchasing gold and vessels."
      },
      {
        title: "Deepavali Maha Lakshmi Puja",
        category: "festival",
        tithi: "Amavasya",
        daysAhead: 32,
        notes: "Chopda Pujan (business ledgers); lighting 108 ghee lamps."
      }
    ]
  };
}
function isLeapYear(year) {
  return year % 4 === 0 && year % 100 !== 0 || year % 400 === 0;
}
function getCalendarDayOfWeek(year, month, day) {
  return new Date(Date.UTC(year, month, day, 12, 0, 0)).getUTCDay();
}
function getDynamicTimezoneOffsetHours(timeZone, referenceDate, fallbackOffsetHours = 5.5) {
  if (!timeZone || timeZone === "Asia/Kolkata" || timeZone === "Asia/Calcutta") {
    return 5.5;
  }
  try {
    const utcNoon = new Date(
      Date.UTC(
        referenceDate.getFullYear(),
        referenceDate.getMonth(),
        referenceDate.getDate(),
        12,
        0,
        0
      )
    );
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      timeZoneName: "shortOffset"
    }).formatToParts(utcNoon);
    const tzPart = parts.find((p) => p.type === "timeZoneName")?.value || "";
    const match = tzPart.match(/(?:GMT|UTC)([+-]\d{1,2})(?::(\d{2}))?/i);
    if (match) {
      const hours = parseInt(match[1], 10);
      const mins = match[2] ? parseInt(match[2], 10) : 0;
      const sign = hours < 0 || match[1].startsWith("-") ? -1 : 1;
      return hours + sign * (mins / 60);
    }
    if (/^(GMT|UTC)$/i.test(tzPart.trim())) {
      return 0;
    }
  } catch (_e) {
  }
  return fallbackOffsetHours;
}
function resolveLocationTimezone(locationName, lat, lng, explicitTzOffsetHours, referenceDate = /* @__PURE__ */ new Date()) {
  const allLocations = getAllLocations();
  const normalizedName = (locationName || "").trim().toLowerCase();
  let matched;
  if (normalizedName) {
    matched = allLocations.find((loc) => loc.name.toLowerCase() === normalizedName) || allLocations.find(
      (loc) => normalizedName.includes(loc.name.toLowerCase()) || loc.name.toLowerCase().includes(normalizedName)
    );
  }
  if (!matched && typeof lat === "number" && typeof lng === "number") {
    let bestDist = Infinity;
    for (const loc of allLocations) {
      const dist = Math.hypot(loc.lat - lat, loc.lng - lng);
      if (dist < bestDist && dist < 1.5) {
        bestDist = dist;
        matched = loc;
      }
    }
  }
  const resolvedLat = typeof lat === "number" && !Number.isNaN(lat) ? lat : matched?.lat ?? 12.9716;
  const resolvedLng = typeof lng === "number" && !Number.isNaN(lng) ? lng : matched?.lng ?? 77.5946;
  const resolvedTimezone = matched?.timezone || (resolvedLng >= 68 && resolvedLng <= 97.5 && resolvedLat >= 6 && resolvedLat <= 37.5 ? "Asia/Kolkata" : "");
  if (typeof explicitTzOffsetHours === "number" && !Number.isNaN(explicitTzOffsetHours)) {
    return {
      lat: resolvedLat,
      lng: resolvedLng,
      timezone: resolvedTimezone || "Asia/Kolkata",
      tzOffsetHours: explicitTzOffsetHours
    };
  }
  if (matched) {
    const dynamicOffset = getDynamicTimezoneOffsetHours(
      matched.timezone,
      referenceDate,
      matched.tzOffsetHours
    );
    return {
      lat: resolvedLat,
      lng: resolvedLng,
      timezone: matched.timezone,
      tzOffsetHours: dynamicOffset
    };
  }
  if (resolvedLng >= 68 && resolvedLng <= 97.5 && resolvedLat >= 6 && resolvedLat <= 37.5) {
    return {
      lat: resolvedLat,
      lng: resolvedLng,
      timezone: "Asia/Kolkata",
      tzOffsetHours: 5.5
    };
  }
  const approxOffset = Math.round(resolvedLng / 15 * 2) / 2;
  return {
    lat: resolvedLat,
    lng: resolvedLng,
    timezone: "UTC",
    tzOffsetHours: approxOffset
  };
}
var TITHI_NAMES = [
  { name: "Pratipada", kannada: "\u0CAA\u0CBE\u0CA1\u0CCD\u0CAF (\u0CAA\u0CCD\u0CB0\u0CA4\u0CBF\u0CAA\u0CA4\u0CCD)", deity: "Agni", desc: "Auspicious for ceremonies, building foundations, and religious rites." },
  { name: "Dwitiya", kannada: "\u0CAC\u0CBF\u0CA6\u0CBF\u0C97\u0CC6 (\u0CA6\u0CCD\u0CB5\u0CBF\u0CA4\u0CC0\u0CAF\u0CBE)", deity: "Brahma", desc: "Favorable for laying foundations, marriage talks, and inaugurations." },
  { name: "Tritiya", kannada: "\u0CA4\u0CA6\u0CBF\u0C97\u0CC6 (\u0CA4\u0CC3\u0CA4\u0CC0\u0CAF\u0CBE)", deity: "Gauri", desc: "Beneficial for artistic work, trading, beauty rituals, and education." },
  { name: "Chaturthi", kannada: "\u0C9A\u0CCC\u0CA4\u0CBF (\u0C9A\u0CA4\u0CC1\u0CB0\u0CCD\u0CA5\u0CBF)", deity: "Ganesha", desc: "Sankashti / Vinayaka Chaturthi. Overcomes hurdles; avoid major travels." },
  { name: "Panchami", kannada: "\u0CAA\u0C82\u0C9A\u0CAE\u0CBF", deity: "Naga / Serpent Devatas", desc: "Highly auspicious for medicine, health rituals, learning, and business." },
  { name: "Shashthi", kannada: "\u0CB7\u0CB7\u0CCD\u0CA0\u0CBF", deity: "Kartikeya (Subrahmanya)", desc: "Favorable for courage, meeting dignitaries, war on debt, and defense." },
  { name: "Saptami", kannada: "\u0CB8\u0CAA\u0CCD\u0CA4\u0CAE\u0CBF", deity: "Surya (Sun God)", desc: "Excellent for commencing travel, buying vehicles, and health remedies." },
  { name: "Ashtami", kannada: "\u0C85\u0CB7\u0CCD\u0C9F\u0CAE\u0CBF", deity: "Durga / Shiva", desc: "Kala Bhairava & Durga worship; fasting. Avoid worldly investments." },
  { name: "Navami", kannada: "\u0CA8\u0CB5\u0CAE\u0CBF", deity: "Rama / Durga", desc: "Ideal for eliminating negativity, discipline, and religious sadhana." },
  { name: "Dashami", kannada: "\u0CA6\u0CB6\u0CAE\u0CBF", deity: "Yama / Dharma", desc: "Favorable for celebrations, government works, property, and weddings." },
  { name: "Ekadashi", kannada: "\u0C8F\u0C95\u0CBE\u0CA6\u0CB6\u0CBF", deity: "Vishnu", desc: "Sacred Hari Dina. Strict fasting / Vrata. Highest spiritual merit." },
  { name: "Dwadashi", kannada: "\u0CA6\u0CCD\u0CB5\u0CBE\u0CA6\u0CB6\u0CBF", deity: "Vishnu / Hari", desc: "Parana day; auspicious for charity, religious vows, and gifting food." },
  { name: "Trayodashi", kannada: "\u0CA4\u0CCD\u0CB0\u0CAF\u0CCB\u0CA6\u0CB6\u0CBF", deity: "Kamadeva / Shiva", desc: "Pradosham window. Worship of Lord Shiva for relief from karmic debts." },
  { name: "Chaturdashi", kannada: "\u0C9A\u0CA4\u0CC1\u0CB0\u0CCD\u0CA6\u0CB6\u0CBF", deity: "Shiva / Kali", desc: "Masa Shivaratri / Tara worship. Intense prayer; avoid marriage/trade." },
  { name: "Purnima", kannada: "\u0CB9\u0CC1\u0CA3\u0CCD\u0CA3\u0CBF\u0CAE\u0CC6 (\u0CAA\u0CC2\u0CB0\u0CCD\u0CA3\u0CBF\u0CAE\u0CBE)", deity: "Chandra / Satyanarayana", desc: "Full moon radiance. Satyanarayana Vrata, charity, prosperity rites." }
];
var NAKSHATRAS = [
  { name: "Ashwini", kannada: "\u0C85\u0CB6\u0CCD\u0CB5\u0CBF\u0CA8\u0CBF", deity: "Ashwini Kumaras", planet: "Ketu", symbol: "Horse Head", element: "Earth", nature: "Kshipra", vivaha: false, business: "Excellent for quick sales, medical trade, and transport." },
  { name: "Bharani", kannada: "\u0CAD\u0CB0\u0CA3\u0CBF", deity: "Yama", planet: "Venus", symbol: "Yoni", element: "Earth", nature: "Ugra", vivaha: false, business: "Caution for partnerships; suitable for restructuring and recovery." },
  { name: "Krittika", kannada: "\u0C95\u0CC3\u0CA4\u0CBF\u0C95\u0CBE", deity: "Agni", planet: "Sun", symbol: "Razor / Flame", element: "Fire", nature: "Misra", vivaha: false, business: "Good for metallurgy, energy sectors, cooking, and decisive actions." },
  { name: "Rohini", kannada: "\u0CB0\u0CCB\u0CB9\u0CBF\u0CA3\u0CBF", deity: "Brahma / Prajapati", planet: "Moon", symbol: "Chariot / Temple", element: "Earth", nature: "Sthira", vivaha: true, business: "Supreme for retail, jewelry, agriculture, real estate, and creative ventures." },
  { name: "Mrigashira", kannada: "\u0CAE\u0CC3\u0C97\u0CB6\u0CBF\u0CB0", deity: "Soma (Chandra)", planet: "Mars", symbol: "Deer Head", element: "Earth", nature: "Mridu", vivaha: true, business: "Favorable for IT, media, research, acquisitions, and partnerships." },
  { name: "Ardra", kannada: "\u0C86\u0CB0\u0CCD\u0CA6\u0CCD\u0CB0\u0CBE", deity: "Rudra", planet: "Rahu", symbol: "Teardrop", element: "Water", nature: "Ugra", vivaha: false, business: "Good for research, software debugging; avoid long-term agreements." },
  { name: "Punarvasu", kannada: "\u0CAA\u0CC1\u0CA8\u0CB0\u0CCD\u0CB5\u0CB8\u0CC1", deity: "Aditi", planet: "Jupiter", symbol: "Bow and Quiver", element: "Water", nature: "Chara", vivaha: true, business: "Ideal for renewed contracts, expansion, education, and hospitality." },
  { name: "Pushya", kannada: "\u0CAA\u0CC1\u0CB7\u0CCD\u0CAF", deity: "Brihaspati", planet: "Saturn", symbol: "Cow Udder / Lotus", element: "Water", nature: "Kshipra", vivaha: false, business: "King of Nakshatras for commerce, gold purchases, investments, and trusts." },
  { name: "Ashlesha", kannada: "\u0C86\u0CB6\u0CCD\u0CB2\u0CC7\u0CB7\u0CBE", deity: "Nagas", planet: "Mercury", symbol: "Coiled Serpent", element: "Water", nature: "Ugra", vivaha: false, business: "Good for secrecy, audit, intellectual work; exercise contract vigilance." },
  { name: "Magha", kannada: "\u0CAE\u0C98\u0CBE", deity: "Pitrus (Ancestors)", planet: "Ketu", symbol: "Royal Throne", element: "Water", nature: "Ugra", vivaha: true, business: "Favorable for inheritance, corporate leadership, and legacy planning." },
  { name: "Purva Phalguni", kannada: "\u0CAA\u0CC2\u0CB0\u0CCD\u0CB5 \u0CAB\u0CB2\u0CCD\u0C97\u0CC1\u0CA3\u0CBF", deity: "Bhaga", planet: "Venus", symbol: "Hammock / Couch", element: "Water", nature: "Ugra", vivaha: false, business: "Splendid for luxury, leisure, apparel, music, and marketing." },
  { name: "Uttara Phalguni", kannada: "\u0C89\u0CA4\u0CCD\u0CA4\u0CB0 \u0CAB\u0CB2\u0CCD\u0C97\u0CC1\u0CA3\u0CBF", deity: "Aryaman", planet: "Sun", symbol: "Bed Legs", element: "Fire", nature: "Sthira", vivaha: true, business: "Excellent for government contracts, partnerships, and enduring ventures." },
  { name: "Hasta", kannada: "\u0CB9\u0CB8\u0CCD\u0CA4", deity: "Savitar (Surya)", planet: "Moon", symbol: "Open Hand", element: "Fire", nature: "Kshipra", vivaha: true, business: "Auspicious for craftsmanship, handshakes, retail, banking, and trade." },
  { name: "Chitra", kannada: "\u0C9A\u0CBF\u0CA4\u0CCD\u0CB0\u0CBE", deity: "Vishwakarma", planet: "Mars", symbol: "Bright Pearl", element: "Fire", nature: "Mridu", vivaha: true, business: "Creative arts, architecture, jewelry design, and high aesthetics." },
  { name: "Swati", kannada: "\u0CB8\u0CCD\u0CB5\u0CBE\u0CA4\u0CBF", deity: "Vayu", planet: "Rahu", symbol: "Shoot of Plant / Coral", element: "Fire", nature: "Chara", vivaha: true, business: "Trade, transportation, import-export, negotiations, and aviation." },
  { name: "Vishakha", kannada: "\u0CB5\u0CBF\u0CB6\u0CBE\u0C96\u0CBE", deity: "Indra-Agni", planet: "Jupiter", symbol: "Triumphal Arch", element: "Fire", nature: "Misra", vivaha: false, business: "Goal execution, aggressive sales campaigns, and celebration of milestones." },
  { name: "Anuradha", kannada: "\u0C85\u0CA8\u0CC1\u0CB0\u0CBE\u0CA7\u0CBE", deity: "Mitra", planet: "Saturn", symbol: "Lotus / Staff", element: "Fire", nature: "Mridu", vivaha: true, business: "Supreme for collaborative alliances, international business, and harmony." },
  { name: "Jyeshtha", kannada: "\u0C9C\u0CCD\u0CAF\u0CC7\u0CB7\u0CCD\u0CA0\u0CBE", deity: "Indra", planet: "Mercury", symbol: "Circular Amulet", element: "Air", nature: "Ugra", vivaha: false, business: "Executive management, defense, intellectual challenges; avoid marriage." },
  { name: "Mula", kannada: "\u0CAE\u0CC2\u0CB2\u0CBE", deity: "Nirriti", planet: "Ketu", symbol: "Tied Bunch of Roots", element: "Air", nature: "Ugra", vivaha: true, business: "Deep investigation, root cause diagnosis, agriculture, mining." },
  { name: "Purva Ashadha", kannada: "\u0CAA\u0CC2\u0CB0\u0CCD\u0CB5\u0CBE\u0CB7\u0CBE\u0CA2", deity: "Apas (Water Goddess)", planet: "Venus", symbol: "Elephant Tusk / Fan", element: "Air", nature: "Ugra", vivaha: false, business: "Public relations, advertising, liquid commodities, and maritime trade." },
  { name: "Uttara Ashadha", kannada: "\u0C89\u0CA4\u0CCD\u0CA4\u0CB0\u0CBE\u0CB7\u0CBE\u0CA2", deity: "Vishvedevas", planet: "Sun", symbol: "Small Bed / Tusk", element: "Air", nature: "Sthira", vivaha: true, business: "Enduring legal contracts, institutional founding, long-term wealth." },
  { name: "Shravana", kannada: "\u0CB6\u0CCD\u0CB0\u0CB5\u0CA3", deity: "Vishnu", planet: "Moon", symbol: "Three Footprints / Ear", element: "Air", nature: "Chara", vivaha: true, business: "Learning, publishing, podcasts, audio tech, counseling, and travel." },
  { name: "Dhanishta", kannada: "\u0CA7\u0CA8\u0CBF\u0CB7\u0CCD\u0CA0\u0CBE", deity: "Eight Vasus", planet: "Mars", symbol: "Drum (Mridangam)", element: "Ether", nature: "Chara", vivaha: true, business: "Wealth attraction, musical instruments, real estate, community organizing." },
  { name: "Shatabhisha", kannada: "\u0CB6\u0CA4\u0CAD\u0CBF\u0CB7\u0CBE", deity: "Varuna", planet: "Rahu", symbol: "Empty Circle / 100 Physicians", element: "Ether", nature: "Chara", vivaha: false, business: "Pharmaceuticals, healthcare tech, astrophysics, water projects." },
  { name: "Purva Bhadrapada", kannada: "\u0CAA\u0CC2\u0CB0\u0CCD\u0CB5 \u0CAD\u0CBE\u0CA6\u0CCD\u0CB0\u0CAA\u0CA6", deity: "Aja Ekapada", planet: "Jupiter", symbol: "Front of Funeral Bed", element: "Ether", nature: "Ugra", vivaha: false, business: "Caution in speculation; suitable for spiritual and occult studies." },
  { name: "Uttara Bhadrapada", kannada: "\u0C89\u0CA4\u0CCD\u0CA4\u0CB0 \u0CAD\u0CBE\u0CA6\u0CCD\u0CB0\u0CAA\u0CA6", deity: "Ahirbudhnya", planet: "Saturn", symbol: "Back of Funeral Bed / Snake", element: "Ether", nature: "Sthira", vivaha: true, business: "Charities, endowments, investments in infrastructure, stable alliances." },
  { name: "Revati", kannada: "\u0CB0\u0CC7\u0CB5\u0CA4\u0CBF", deity: "Pushan", planet: "Mercury", symbol: "Fish / Pair of Fish", element: "Ether", nature: "Mridu", vivaha: true, business: "Travel agencies, animal husbandry, gems, safe voyages, and nurturing wealth." }
];
var YOGAS = [
  { name: "Vishkambha", kannada: "\u0CB5\u0CBF\u0CB7\u0CCD\u0C95\u0C82\u0CAD", nature: "Ashubha", meaning: "Obstacle; keep patience" },
  { name: "Priti", kannada: "\u0CAA\u0CCD\u0CB0\u0CC0\u0CA4\u0CBF", nature: "Shubha", meaning: "Mutual love, friendship, and success" },
  { name: "Ayushman", kannada: "\u0C86\u0CAF\u0CC1\u0CB7\u0CCD\u0CAE\u0CBE\u0CA8\u0CCD", nature: "Shubha", meaning: "Longevity and vitality" },
  { name: "Saubhagya", kannada: "\u0CB8\u0CCC\u0CAD\u0CBE\u0C97\u0CCD\u0CAF", nature: "Shubha", meaning: "Good fortune and marital bliss" },
  { name: "Shobhana", kannada: "\u0CB6\u0CCB\u0CAD\u0CA8", nature: "Shubha", meaning: "Splendor and aesthetic delight" },
  { name: "Atiganda", kannada: "\u0C85\u0CA4\u0CBF\u0C97\u0C82\u0CA1", nature: "Ashubha", meaning: "Severe knots; avoid inaugurations" },
  { name: "Sukarma", kannada: "\u0CB8\u0CC1\u0C95\u0CB0\u0CCD\u0CAE", nature: "Shubha", meaning: "Noble deeds and fruitful effort" },
  { name: "Dhriti", kannada: "\u0CA7\u0CC3\u0CA4\u0CBF", nature: "Shubha", meaning: "Steadfastness and endurance" },
  { name: "Shoola", kannada: "\u0CB6\u0CC2\u0CB2", nature: "Ashubha", meaning: "Piercing pain; avoid disputes" },
  { name: "Ganda", kannada: "\u0C97\u0C82\u0CA1", nature: "Ashubha", meaning: "Hurdles in travel or deals" },
  { name: "Vriddhi", kannada: "\u0CB5\u0CC3\u0CA6\u0CCD\u0CA7\u0CBF", nature: "Shubha", meaning: "Growth, profit, and prosperity" },
  { name: "Dhruva", kannada: "\u0CA7\u0CCD\u0CB0\u0CC1\u0CB5", nature: "Shubha", meaning: "Fixed, permanent, and reliable" },
  { name: "Vyaghata", kannada: "\u0CB5\u0CCD\u0CAF\u0CBE\u0C98\u0CBE\u0CA4", nature: "Ashubha", meaning: "Striking blow; avoid high risk" },
  { name: "Harshana", kannada: "\u0CB9\u0CB0\u0CCD\u0CB7\u0CA3", nature: "Shubha", meaning: "Joy, celebration, and merriment" },
  { name: "Vajra", kannada: "\u0CB5\u0C9C\u0CCD\u0CB0", nature: "Ashubha", meaning: "Diamond-hard resistance; caution" },
  { name: "Asiddhi", kannada: "\u0C85\u0CB8\u0CBF\u0CA6\u0CCD\u0CA7\u0CBF", nature: "Ashubha", meaning: "Incomplete; postpone signing" },
  { name: "Vyatipata", kannada: "\u0CB5\u0CCD\u0CAF\u0CA4\u0CC0\u0CAA\u0CBE\u0CA4", nature: "Ashubha", meaning: "Calamity; dedicated to Japa/prayer" },
  { name: "Variyana", kannada: "\u0CB5\u0CB0\u0CC0\u0CAF\u0CBE\u0CA8", nature: "Shubha", meaning: "Comfort, wealth, and elegance" },
  { name: "Parigha", kannada: "\u0CAA\u0CB0\u0CBF\u0C98", nature: "Ashubha", meaning: "Iron bar/obstacle" },
  { name: "Shiva", kannada: "\u0CB6\u0CBF\u0CB5", nature: "Shubha", meaning: "Auspicious, serene, and pure" },
  { name: "Siddha", kannada: "\u0CB8\u0CBF\u0CA6\u0CCD\u0CA7", nature: "Shubha", meaning: "Accomplishment and triumph" },
  { name: "Sadhya", kannada: "\u0CB8\u0CBE\u0CA7\u0CCD\u0CAF", nature: "Shubha", meaning: "Attainable and cooperative" },
  { name: "Shubha", kannada: "\u0CB6\u0CC1\u0CAD", nature: "Shubha", meaning: "Blessed, fortunate, and auspicious" },
  { name: "Shukla", kannada: "\u0CB6\u0CC1\u0C95\u0CCD\u0CB2", nature: "Shubha", meaning: "Bright, luminous, and clear" },
  { name: "Brahma", kannada: "\u0CAC\u0CCD\u0CB0\u0CB9\u0CCD\u0CAE", nature: "Shubha", meaning: "Divine consciousness and wisdom" },
  { name: "Indra", kannada: "\u0C87\u0C82\u0CA6\u0CCD\u0CB0", nature: "Shubha", meaning: "Leadership, authority, and power" },
  { name: "Vaidhriti", kannada: "\u0CB5\u0CC8\u0CA7\u0CC3\u0CA4\u0CBF", nature: "Ashubha", meaning: "Turbulence; best spent in worship" }
];
var KARANAS = [
  { name: "Bava", kannada: "\u0CAC\u0CB5", type: "Chara", nature: "Shubha", meaning: "Creative and initiating energy" },
  { name: "Balava", kannada: "\u0CAC\u0CBE\u0CB2\u0CB5", type: "Chara", nature: "Shubha", meaning: "Spiritual rites and auspicious works" },
  { name: "Kaulava", kannada: "\u0C95\u0CCC\u0CB2\u0CB5", type: "Chara", nature: "Shubha", meaning: "Friendship and partnerships" },
  { name: "Taitila", kannada: "\u0CA4\u0CC8\u0CA4\u0CBF\u0CB2", type: "Chara", nature: "Shubha", meaning: "Fame, prestige, and construction" },
  { name: "Garija", kannada: "\u0C97\u0CB0\u0CBF\u0C9C", type: "Chara", nature: "Shubha", meaning: "Agriculture, planting, and trade" },
  { name: "Vanija", kannada: "\u0CB5\u0CA3\u0CBF\u0C9C", type: "Chara", nature: "Shubha", meaning: "Commerce, sales, and agreements" },
  { name: "Vishti (Bhadra)", kannada: "\u0CB5\u0CBF\u0CB7\u0CCD\u0C9F\u0CBF (\u0CAD\u0CA6\u0CCD\u0CB0\u0CBE)", type: "Chara", nature: "Vishti", meaning: "Bhadra Karana - Strictly avoid marriages, travel, and contracts" },
  { name: "Shakuni", kannada: "\u0CB6\u0C95\u0CC1\u0CA8\u0CBF", type: "Sthira", nature: "Ashubha", meaning: "Fixed Karana - Healing and medicine" },
  { name: "Chatushpada", kannada: "\u0C9A\u0CA4\u0CC1\u0CB7\u0CCD\u0CAA\u0CBE\u0CA6", type: "Sthira", nature: "Ashubha", meaning: "Fixed Karana - Ancestral Tarpan and donations" },
  { name: "Naga", kannada: "\u0CA8\u0CBE\u0C97", type: "Sthira", nature: "Ashubha", meaning: "Fixed Karana - Serpent worship and mantra" },
  { name: "Kintughna", kannada: "\u0C95\u0CBF\u0C82\u0CB8\u0CCD\u0CA4\u0CC1\u0C98\u0CCD\u0CA8", type: "Sthira", nature: "Shubha", meaning: "Overcomes obstacles; noble beginnings" }
];
var VARA_INFO = [
  { day: 0, name: "Ravivara", kannada: "\u0CAD\u0CBE\u0CA8\u0CC1\u0CB5\u0CBE\u0CB0 (\u0CB0\u0CB5\u0CBF\u0CB5\u0CBE\u0CB0)", planet: "Surya (Sun)" },
  { day: 1, name: "Somavara", kannada: "\u0CB8\u0CCB\u0CAE\u0CB5\u0CBE\u0CB0", planet: "Chandra (Moon)" },
  { day: 2, name: "Mangalavara", kannada: "\u0CAE\u0C82\u0C97\u0CB3\u0CB5\u0CBE\u0CB0", planet: "Kuja / Mangala (Mars)" },
  { day: 3, name: "Budhavara", kannada: "\u0CAC\u0CC1\u0CA7\u0CB5\u0CBE\u0CB0", planet: "Budha (Mercury)" },
  { day: 4, name: "Guruvara", kannada: "\u0C97\u0CC1\u0CB0\u0CC1\u0CB5\u0CBE\u0CB0 (\u0CAC\u0CC3\u0CB9\u0CB8\u0CCD\u0CAA\u0CA4\u0CBF\u0CB5\u0CBE\u0CB0)", planet: "Brihaspati / Guru (Jupiter)" },
  { day: 5, name: "Shukravara", kannada: "\u0CB6\u0CC1\u0C95\u0CCD\u0CB0\u0CB5\u0CBE\u0CB0", planet: "Shukra (Venus)" },
  { day: 6, name: "Shanivara", kannada: "\u0CB6\u0CA8\u0CBF\u0CB5\u0CBE\u0CB0", planet: "Shani (Saturn)" }
];
function calculateSunTimes(date, lat = 12.9716, lng = 77.5946, tzOffsetHours = 5.5) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();
  const totalOffsetMinutes = Math.round((Number.isFinite(tzOffsetHours) ? tzOffsetHours : 5.5) * 60);
  const localMidnightUtcMs = Date.UTC(year, month, day, 0, 0, 0) - totalOffsetMinutes * 60 * 1e3;
  const startDate = new Date(localMidnightUtcMs);
  const formatMin = (m) => {
    const totalMinutes = Math.round(m);
    const normalized = (totalMinutes % 1440 + 1440) % 1440;
    const h = Math.floor(normalized / 60);
    const min = Math.floor(normalized % 60);
    const ampm = h >= 12 ? "PM" : "AM";
    const displayH = h > 12 ? h - 12 : h === 0 ? 12 : h;
    return `${String(displayH).padStart(2, "0")}:${String(min).padStart(2, "0")} ${ampm}`;
  };
  try {
    const observer = new Astronomy.Observer(lat, lng, 0);
    const sunriseEv = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, 1, startDate, 1.5);
    const sunsetEv = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, -1, startDate, 1.5);
    if (sunriseEv && sunsetEv) {
      const sunriseMin2 = Math.round((sunriseEv.date.getTime() - localMidnightUtcMs) / 6e4);
      const sunsetMin2 = Math.round((sunsetEv.date.getTime() - localMidnightUtcMs) / 6e4);
      const solarNoonMin = Math.round((sunriseMin2 + sunsetMin2) / 2);
      return {
        sunriseStr: formatMin(sunriseMin2),
        sunsetStr: formatMin(sunsetMin2),
        sunriseMin: sunriseMin2,
        sunsetMin: sunsetMin2,
        solarNoonMin
      };
    }
  } catch {
  }
  const dayOfYear = Math.round(
    (Date.UTC(year, month, day) - Date.UTC(year, 0, 0)) / 864e5
  );
  const daysInYear = isLeapYear(year) ? 366 : 365;
  const gamma = 2 * Math.PI / daysInYear * (dayOfYear - 1);
  const eqTimeMinutes = 229.18 * (75e-6 + 1868e-6 * Math.cos(gamma) - 0.032077 * Math.sin(gamma) - 0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma));
  const decRad = 6918e-6 - 0.399912 * Math.cos(gamma) + 0.070257 * Math.sin(gamma) - 6758e-6 * Math.cos(2 * gamma) + 907e-6 * Math.sin(2 * gamma) - 2697e-6 * Math.cos(3 * gamma) + 148e-5 * Math.sin(3 * gamma);
  const latRad = lat * Math.PI / 180;
  const zenithRad = 90.833 * Math.PI / 180;
  const cosH = (Math.cos(zenithRad) - Math.sin(latRad) * Math.sin(decRad)) / (Math.cos(latRad) * Math.cos(decRad));
  const clampedCosH = Math.max(-1, Math.min(1, cosH));
  const hourAngleDeg = Math.acos(clampedCosH) * 180 / Math.PI;
  const solarNoonMinutes = 720 - 4 * lng - eqTimeMinutes + tzOffsetHours * 60;
  const halfDayMinutes = hourAngleDeg * 4;
  const sunriseMin = Math.round(solarNoonMinutes - halfDayMinutes);
  const sunsetMin = Math.round(solarNoonMinutes + halfDayMinutes);
  return {
    sunriseStr: formatMin(sunriseMin),
    sunsetStr: formatMin(sunsetMin),
    sunriseMin,
    sunsetMin,
    solarNoonMin: Math.round(solarNoonMinutes)
  };
}
function calculateMoonTimes(date, lat = 12.9716, lng = 77.5946, tzOffsetHours = 5.5) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();
  const totalOffsetMinutes = Math.round((Number.isFinite(tzOffsetHours) ? tzOffsetHours : 5.5) * 60);
  const localMidnightUtcMs = Date.UTC(year, month, day, 0, 0, 0) - totalOffsetMinutes * 60 * 1e3;
  const startDate = new Date(localMidnightUtcMs);
  try {
    const observer = new Astronomy.Observer(lat, lng, 0);
    const riseEv = Astronomy.SearchRiseSet(Astronomy.Body.Moon, observer, 1, startDate, 1.5);
    const setEv = Astronomy.SearchRiseSet(Astronomy.Body.Moon, observer, -1, startDate, 1.5);
    return {
      moonriseStr: riseEv ? formatTransitionTimeInLocationTz(riseEv.date.getTime(), localMidnightUtcMs, tzOffsetHours) : "--:--",
      moonsetStr: setEv ? formatTransitionTimeInLocationTz(setEv.date.getTime(), localMidnightUtcMs, tzOffsetHours) : "--:--"
    };
  } catch {
    return { moonriseStr: "--:--", moonsetStr: "--:--" };
  }
}
function getInauspiciousTimings(dayOfWeek, sunriseMin = 369, sunsetMin = 1097) {
  const daytimeMinutes = sunsetMin - sunriseMin;
  const slotDuration = daytimeMinutes / 8;
  const rahuPart = [8, 2, 7, 5, 6, 4, 3][dayOfWeek];
  const yamaPart = [5, 4, 3, 2, 1, 7, 6][dayOfWeek];
  const gulikaPart = [7, 6, 5, 4, 3, 2, 1][dayOfWeek];
  const formatPeriod = (part) => {
    const startMin = Math.round(sunriseMin + (part - 1) * slotDuration);
    const endMin = Math.round(sunriseMin + part * slotDuration);
    const formatTime = (totalMin) => {
      const roundedMin = Math.round(totalMin);
      const normalized = (roundedMin % 1440 + 1440) % 1440;
      const h = Math.floor(normalized / 60);
      const m = Math.floor(normalized % 60);
      const ampm = h >= 12 ? "PM" : "AM";
      const displayH = h > 12 ? h - 12 : h === 0 ? 12 : h;
      return `${String(displayH).padStart(2, "0")}:${String(m).padStart(2, "0")} ${ampm}`;
    };
    return `${formatTime(startMin)} - ${formatTime(endMin)}`;
  };
  return {
    rahuKalam: formatPeriod(rahuPart),
    yamaganda: formatPeriod(yamaPart),
    gulikaKalam: formatPeriod(gulikaPart),
    durMuhurta: dayOfWeek === 0 ? "04:20 PM - 05:08 PM" : dayOfWeek === 2 ? "08:32 AM - 09:20 AM" : "12:45 PM - 01:33 PM",
    varjyam: "09:15 PM - 10:48 PM"
  };
}
function getChoghadiyaSlots(dayOfWeek, sunriseMin = 369, sunsetMin = 1097) {
  const sequences = {
    0: ["Udveg", "Char", "Labh", "Amrit", "Kaal", "Shubh", "Rog", "Udveg"],
    1: ["Amrit", "Kaal", "Shubh", "Rog", "Udveg", "Char", "Labh", "Amrit"],
    2: ["Rog", "Udveg", "Char", "Labh", "Amrit", "Kaal", "Shubh", "Rog"],
    3: ["Kaal", "Shubh", "Rog", "Udveg", "Char", "Labh", "Amrit", "Kaal"],
    4: ["Shubh", "Rog", "Udveg", "Char", "Labh", "Amrit", "Kaal", "Shubh"],
    5: ["Char", "Labh", "Amrit", "Kaal", "Shubh", "Rog", "Udveg", "Char"],
    6: ["Kaal", "Shubh", "Rog", "Udveg", "Char", "Labh", "Amrit", "Kaal"]
  };
  const list = sequences[dayOfWeek] || sequences[0];
  const natures = {
    Amrit: "Amrit (Best)",
    Shubh: "Shubh (Good)",
    Labh: "Labh (Gain)",
    Char: "Char (Neutral)",
    Rog: "Rog (Evil)",
    Kaal: "Kaal (Loss)",
    Udveg: "Udveg (Anxiety)"
  };
  const daytimeMinutes = sunsetMin - sunriseMin;
  const slotDuration = daytimeMinutes / 8;
  return list.map((item, idx) => {
    const startM = Math.round(sunriseMin + idx * slotDuration);
    const endM = Math.round(sunriseMin + (idx + 1) * slotDuration);
    const formatTime = (totalMin) => {
      const roundedMin = Math.round(totalMin);
      const normalized = (roundedMin % 1440 + 1440) % 1440;
      const h = Math.floor(normalized / 60);
      const m = Math.floor(normalized % 60);
      const ampm = h >= 12 ? "PM" : "AM";
      const displayH = h > 12 ? h - 12 : h === 0 ? 12 : h;
      return `${String(displayH).padStart(2, "0")}:${String(m).padStart(2, "0")} ${ampm}`;
    };
    return {
      name: item,
      nature: natures[item],
      isAuspicious: item === "Amrit" || item === "Shubh" || item === "Labh",
      startTime: formatTime(startM),
      endTime: formatTime(endM)
    };
  });
}
function calculateRashiAndNakshatra(siderealMoonLongitude) {
  const normalizedLon = (siderealMoonLongitude % 360 + 360) % 360;
  const totalMinutes = normalizedLon * 60;
  const nakshatraIndex = Math.floor(totalMinutes / 800) % 27;
  const nakshatraNumber = nakshatraIndex + 1;
  const pada = Math.floor(totalMinutes / 200) % 4 + 1;
  const remainderMinutes = totalMinutes % 800;
  const elapsedPercent = Math.round(remainderMinutes / 800 * 1e3) / 10;
  const remainingPercent = Math.round((100 - elapsedPercent) * 10) / 10;
  const NAKSHATRA_NAMES2 = [
    "Ashwini",
    "Bharani",
    "Krittika",
    "Rohini",
    "Mrigashira",
    "Ardra",
    "Punarvasu",
    "Pushya",
    "Ashlesha",
    "Magha",
    "Purva Phalguni",
    "Uttara Phalguni",
    "Hasta",
    "Chitra",
    "Swati",
    "Vishakha",
    "Anuradha",
    "Jyeshtha",
    "Mula",
    "Purva Ashadha",
    "Uttara Ashadha",
    "Shravana",
    "Dhanishta",
    "Shatabhisha",
    "Purva Bhadrapada",
    "Uttara Bhadrapada",
    "Revati"
  ];
  const rashiIndex = Math.floor(normalizedLon / 30) % 12;
  const rashiNumber = rashiIndex + 1;
  const rashiDegree = normalizedLon % 30;
  const RASHIS = [
    "Mesha (Aries)",
    "Vrishabha (Taurus)",
    "Mithuna (Gemini)",
    "Karka (Cancer)",
    "Simha (Leo)",
    "Kanya (Virgo)",
    "Tula (Libra)",
    "Vrishchika (Scorpio)",
    "Dhanu (Sagittarius)",
    "Makara (Capricorn)",
    "Kumbha (Aquarius)",
    "Meena (Pisces)"
  ];
  const SANSKRIT_RASHIS = [
    "Mesha",
    "Vrishabha",
    "Mithuna",
    "Karka",
    "Simha",
    "Kanya",
    "Tula",
    "Vrishchika",
    "Dhanu",
    "Makara",
    "Kumbha",
    "Meena"
  ];
  return {
    nakshatra: NAKSHATRA_NAMES2[nakshatraIndex],
    nakshatraIndex,
    nakshatraNumber,
    nextNakshatra: NAKSHATRA_NAMES2[(nakshatraIndex + 1) % 27],
    pada,
    totalMinutes,
    remainderMinutes,
    elapsedPercent,
    remainingPercent,
    rashi: RASHIS[rashiIndex],
    sanskritRashi: SANSKRIT_RASHIS[rashiIndex],
    rashiIndex,
    rashiNumber,
    rashiDegree,
    longitude: normalizedLon
  };
}
function calculateLahiriAyanamshaDeg(time) {
  const jdTT = time.tt + 2451545;
  const T = (jdTT - 2451545) / 36525;
  return 23.85709233 + 1.396971278 * T - 3086e-7 * T * T;
}
function calculateSiderealPositionsAtUtc(utcMs) {
  const safeUtcMs = Number.isFinite(utcMs) ? utcMs : Date.UTC(1995, 4, 15, 6, 0, 0);
  const utcDate = new Date(safeUtcMs);
  const time = Astronomy.MakeTime(utcDate);
  const ayanamsha = calculateLahiriAyanamshaDeg(time);
  const geoMoonVector = Astronomy.GeoMoon(utcDate);
  const moonEcliptic = Astronomy.Ecliptic(geoMoonVector);
  const tropicalMoonLon = (moonEcliptic.elon % 360 + 360) % 360;
  const siderealMoonLong = ((tropicalMoonLon - ayanamsha) % 360 + 360) % 360;
  const sunVector = Astronomy.GeoVector(Astronomy.Body.Sun, utcDate, true);
  const sunEcliptic = Astronomy.Ecliptic(sunVector);
  const tropicalSunLon = (sunEcliptic.elon % 360 + 360) % 360;
  const siderealSunLong = ((tropicalSunLon - ayanamsha) % 360 + 360) % 360;
  return {
    moonSiderealLong: siderealMoonLong,
    sunSiderealLong: siderealSunLong,
    tropicalMoonLon,
    tropicalSunLon,
    ayanamsha
  };
}
function formatTransitionTimeInLocationTz(transitionUtcMs, localMidnightUtcMs, tzOffsetHours) {
  const localShiftedMs = transitionUtcMs + Math.round(tzOffsetHours * 60) * 60 * 1e3;
  const shiftedDate = new Date(localShiftedMs);
  const hours = shiftedDate.getUTCHours();
  const minutes = shiftedDate.getUTCMinutes();
  const ampm = hours >= 12 ? "PM" : "AM";
  const displayH = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
  const timeStr = `${String(displayH).padStart(2, "0")}:${String(minutes).padStart(2, "0")} ${ampm}`;
  const elapsedMinutesFromMidnight = (transitionUtcMs - localMidnightUtcMs) / 6e4;
  if (elapsedMinutesFromMidnight >= 1440) {
    return `${timeStr} (+1d)`;
  }
  return timeStr;
}
function formatGhatiVighati(elapsedMinutesFromSunrise) {
  const safeMin = Math.max(0, elapsedMinutesFromSunrise);
  const totalVighatis = Math.round(safeMin / 0.4);
  const ghatis = Math.floor(totalVighatis / 60);
  const vighatis = totalVighatis % 60;
  return `${String(ghatis).padStart(2, "0")} Gh ${String(vighatis).padStart(2, "0")} Vi`;
}
function findBoundaryCrossingUtcMs(startUtcMs, angle0, targetDeltaDeg, getAngleDeg, maxSearchHours = 72) {
  const stepMs = 3 * 3600 * 1e3;
  const maxSteps = Math.ceil(maxSearchHours / 3);
  let prevMs = startUtcMs;
  let prevAngle = angle0;
  let cumDelta = 0;
  let loMs = startUtcMs;
  let loDelta = 0;
  let hiMs = startUtcMs + stepMs;
  let bracketFound = false;
  for (let i = 1; i <= maxSteps; i++) {
    const curMs = startUtcMs + i * stepMs;
    const curAngle = getAngleDeg(curMs);
    const stepDelta = (curAngle - prevAngle + 540) % 360 - 180;
    const nextCumDelta = cumDelta + stepDelta;
    if (nextCumDelta >= targetDeltaDeg) {
      loMs = prevMs;
      loDelta = cumDelta;
      hiMs = curMs;
      bracketFound = true;
      break;
    }
    prevMs = curMs;
    prevAngle = curAngle;
    cumDelta = nextCumDelta;
  }
  if (!bracketFound) {
    return startUtcMs + maxSearchHours * 3600 * 1e3;
  }
  let left = loMs;
  let leftAngle = getAngleDeg(left);
  let leftCum = loDelta;
  let right = hiMs;
  for (let iter = 0; iter < 20; iter++) {
    const mid = Math.floor((left + right) / 2);
    const midAngle = getAngleDeg(mid);
    const midStep = (midAngle - leftAngle + 540) % 360 - 180;
    const midCum = leftCum + midStep;
    if (midCum >= targetDeltaDeg) {
      right = mid;
    } else {
      left = mid;
      leftAngle = midAngle;
      leftCum = midCum;
    }
  }
  return right;
}
function computeAstronomicalTransitions(sunriseUtcMs, localMidnightUtcMs, tzOffsetHours) {
  const pos0 = calculateSiderealPositionsAtUtc(sunriseUtcMs);
  const getMoonSidereal = (utcMs) => {
    const utcDate = new Date(utcMs);
    const time = Astronomy.MakeTime(utcDate);
    const ayan = calculateLahiriAyanamshaDeg(time);
    const ecl = Astronomy.Ecliptic(Astronomy.GeoMoon(utcDate));
    return ((ecl.elon - ayan) % 360 + 360) % 360;
  };
  const getElongationSidereal = (utcMs) => {
    const p = calculateSiderealPositionsAtUtc(utcMs);
    return ((p.moonSiderealLong - p.sunSiderealLong) % 360 + 360) % 360;
  };
  const getYogaAngleSidereal = (utcMs) => {
    const p = calculateSiderealPositionsAtUtc(utcMs);
    return ((p.moonSiderealLong + p.sunSiderealLong) % 360 + 360) % 360;
  };
  const elong0 = ((pos0.moonSiderealLong - pos0.sunSiderealLong) % 360 + 360) % 360;
  const currentTithiIndex = Math.floor(elong0 / 12);
  const remElong = (currentTithiIndex + 1) * 12 - elong0;
  const tithiEndUtcMs = findBoundaryCrossingUtcMs(sunriseUtcMs, elong0, remElong, getElongationSidereal, 40);
  const nakSpanDeg = 800 / 60;
  const moon0 = pos0.moonSiderealLong;
  const currentNakIndex = Math.floor(moon0 * 60 / 800) % 27;
  const remNakDeg = (currentNakIndex + 1) * nakSpanDeg - moon0;
  const nakEndUtcMs = findBoundaryCrossingUtcMs(sunriseUtcMs, moon0, remNakDeg, getMoonSidereal, 40);
  const yoga0 = ((pos0.moonSiderealLong + pos0.sunSiderealLong) % 360 + 360) % 360;
  const currentYogaIndex = Math.floor(yoga0 * 60 / 800) % 27;
  const remYogaDeg = (currentYogaIndex + 1) * nakSpanDeg - yoga0;
  const yogaEndUtcMs = findBoundaryCrossingUtcMs(sunriseUtcMs, yoga0, remYogaDeg, getYogaAngleSidereal, 40);
  const currentRashiIndex = Math.floor(moon0 / 30) % 12;
  const nextRashiIndex = (currentRashiIndex + 1) % 12;
  const remRashiDeg = (currentRashiIndex + 1) * 30 - moon0;
  const rashiEndUtcMs = findBoundaryCrossingUtcMs(sunriseUtcMs, moon0, remRashiDeg, getMoonSidereal, 72);
  const rashiElapsedMinFromSunrise = (rashiEndUtcMs - sunriseUtcMs) / 6e4;
  const crossesRashiToday = rashiElapsedMinFromSunrise >= 0 && rashiElapsedMinFromSunrise < 1440;
  return {
    posAtSunrise: pos0,
    tithiEndTime: formatTransitionTimeInLocationTz(tithiEndUtcMs, localMidnightUtcMs, tzOffsetHours),
    tithiGhatiVighati: formatGhatiVighati((tithiEndUtcMs - sunriseUtcMs) / 6e4),
    nakshatraEndTime: formatTransitionTimeInLocationTz(nakEndUtcMs, localMidnightUtcMs, tzOffsetHours),
    nakshatraGhatiVighati: formatGhatiVighati((nakEndUtcMs - sunriseUtcMs) / 6e4),
    yogaEndTime: formatTransitionTimeInLocationTz(yogaEndUtcMs, localMidnightUtcMs, tzOffsetHours),
    yogaGhatiVighati: formatGhatiVighati((yogaEndUtcMs - sunriseUtcMs) / 6e4),
    rashiTransitionTime: formatTransitionTimeInLocationTz(rashiEndUtcMs, localMidnightUtcMs, tzOffsetHours),
    rashiTransitionGhatiVighati: formatGhatiVighati(rashiElapsedMinFromSunrise),
    currentRashiIndex,
    nextRashiIndex,
    crossesRashiToday
  };
}
var VEDIC_RASHIS_LIST = [
  "Mesha",
  "Vrishabha",
  "Mithuna",
  "Karka",
  "Simha",
  "Kanya",
  "Tula",
  "Vrishchika",
  "Dhanu",
  "Makara",
  "Kumbha",
  "Meena"
];
var VEDIC_RASHIS_ENGLISH_LIST = [
  "Mesha (Aries)",
  "Vrishabha (Taurus)",
  "Mithuna (Gemini)",
  "Karka (Cancer)",
  "Simha (Leo)",
  "Kanya (Virgo)",
  "Tula (Libra)",
  "Vrishchika (Scorpio)",
  "Dhanu (Sagittarius)",
  "Makara (Capricorn)",
  "Kumbha (Aquarius)",
  "Meena (Pisces)"
];
function generateDailyPanchanga(date, locationName = "Bengaluru Urban, Karnataka", lat = 12.9716, lng = 77.5946, tzOffsetHours) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();
  const dayOfWeek = getCalendarDayOfWeek(year, month, day);
  const resolvedLoc = resolveLocationTimezone(locationName, lat, lng, tzOffsetHours, date);
  const effectiveLat = resolvedLoc.lat;
  const effectiveLng = resolvedLoc.lng;
  const effectiveTzOffset = resolvedLoc.tzOffsetHours;
  const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const id = `${dateStr}_${locationName.replace(/[^a-zA-Z0-9]/g, "_")}`;
  const sunTimes = calculateSunTimes(date, effectiveLat, effectiveLng, effectiveTzOffset);
  const localMidnightUtcMs = Date.UTC(year, month, day, 0, 0, 0) - Math.round(effectiveTzOffset * 3600 * 1e3);
  const sunriseUtcMs = localMidnightUtcMs + sunTimes.sunriseMin * 60 * 1e3;
  const transitions = computeAstronomicalTransitions(
    sunriseUtcMs,
    localMidnightUtcMs,
    effectiveTzOffset
  );
  const sidereal = transitions.posAtSunrise;
  const zodiac = calculateRashiAndNakshatra(sidereal.moonSiderealLong);
  const nakshatraIndex = zodiac.nakshatraIndex;
  const nakshatraItem = NAKSHATRAS[nakshatraIndex];
  const pada = zodiac.pada;
  const moonRashiIndex = zodiac.rashiIndex;
  const sunRashiIndex = Math.floor(sidereal.sunSiderealLong / 30) % 12;
  const lunarElongation = ((sidereal.moonSiderealLong - sidereal.sunSiderealLong) % 360 + 360) % 360;
  const lunarCycleDay = Math.min(29, Math.floor(lunarElongation / 12));
  const isShukla = lunarCycleDay < 15;
  const tithiIndex = lunarCycleDay < 15 ? lunarCycleDay : lunarCycleDay - 15;
  const tithiTemplate = TITHI_NAMES[tithiIndex] || TITHI_NAMES[0];
  const pakshaStr = isShukla ? "Shukla" : "Krishna";
  const tithiName = lunarCycleDay === 14 ? "Purnima" : lunarCycleDay === 29 ? "Amavasya" : `${pakshaStr} ${tithiTemplate.name}`;
  const kannadaTithi = lunarCycleDay === 14 ? "\u0CB9\u0CC1\u0CA3\u0CCD\u0CA3\u0CBF\u0CAE\u0CC6 (\u0CAA\u0CC2\u0CB0\u0CCD\u0CA3\u0CBF\u0CAE\u0CBE)" : lunarCycleDay === 29 ? "\u0C85\u0CAE\u0CBE\u0CB5\u0CBE\u0CB8\u0CCD\u0CAF\u0CC6" : `${isShukla ? "\u0CB6\u0CC1\u0C95\u0CCD\u0CB2" : "\u0C95\u0CC3\u0CB7\u0CCD\u0CA3"} ${tithiTemplate.kannada}`;
  const nextLunarCycleDay = (lunarCycleDay + 1) % 30;
  const nextIsShukla = nextLunarCycleDay < 15;
  const nextTithiIdx = nextIsShukla ? nextLunarCycleDay : nextLunarCycleDay - 15;
  const nextTithiName = nextLunarCycleDay === 14 ? "Purnima" : nextLunarCycleDay === 29 ? "Amavasya" : `${nextIsShukla ? "Shukla" : "Krishna"} ${TITHI_NAMES[nextTithiIdx].name}`;
  const tithiInfo = {
    number: lunarCycleDay + 1,
    name: tithiName,
    kannadaName: kannadaTithi,
    paksha: isShukla ? "Shukla" : "Krishna",
    endTime: transitions.tithiEndTime,
    ghatiVighati: transitions.tithiGhatiVighati,
    nextTithiName,
    deity: tithiTemplate.deity,
    description: tithiTemplate.desc,
    specialSignificance: lunarCycleDay === 10 || lunarCycleDay === 25 ? "Ekadashi Vrata - sacred Vaishnava fasting" : lunarCycleDay === 14 ? "Full Moon - Satyanarayana Puja" : lunarCycleDay === 29 ? "Amavasya - Ancestral Pitru worship" : void 0
  };
  const nakshatraInfo = {
    number: zodiac.nakshatraNumber,
    name: nakshatraItem.name,
    kannadaName: nakshatraItem.kannada,
    pada,
    endTime: transitions.nakshatraEndTime,
    ghatiVighati: transitions.nakshatraGhatiVighati,
    nextNakshatraName: zodiac.nextNakshatra,
    remainderMinutes: Math.round(zodiac.remainderMinutes * 10) / 10,
    elapsedPercent: zodiac.elapsedPercent,
    remainingPercent: zodiac.remainingPercent,
    deity: nakshatraItem.deity,
    rulingPlanet: nakshatraItem.planet,
    symbol: nakshatraItem.symbol,
    element: nakshatraItem.element,
    nature: nakshatraItem.nature,
    isVivahaAuspicious: nakshatraItem.vivaha,
    businessAuspiciousness: nakshatraItem.business
  };
  const yogaAngle = (sidereal.moonSiderealLong + sidereal.sunSiderealLong) % 360;
  const yogaIndex = Math.floor(yogaAngle * 60 / 800) % 27;
  const yogaItem = YOGAS[yogaIndex] || YOGAS[0];
  const yogaInfo = {
    number: yogaIndex + 1,
    name: yogaItem.name,
    kannadaName: yogaItem.kannada,
    endTime: transitions.yogaEndTime,
    ghatiVighati: transitions.yogaGhatiVighati,
    nature: yogaItem.nature,
    meaning: yogaItem.meaning
  };
  const karanaIndex = Math.floor(lunarElongation / 6) % 11;
  const karanaItem = KARANAS[karanaIndex] || KARANAS[0];
  const karanaInfo = {
    number: karanaIndex + 1,
    name: karanaItem.name,
    kannadaName: karanaItem.kannada,
    type: karanaItem.type,
    nature: karanaItem.nature,
    meaning: karanaItem.meaning
  };
  const varaItem = VARA_INFO[dayOfWeek] || VARA_INFO[0];
  const ashubha = getInauspiciousTimings(dayOfWeek, sunTimes.sunriseMin, sunTimes.sunsetMin);
  const dayChoghadiya = getChoghadiyaSlots(dayOfWeek, sunTimes.sunriseMin, sunTimes.sunsetMin);
  const abhijitStart = sunTimes.solarNoonMin - 24;
  const abhijitEnd = sunTimes.solarNoonMin + 24;
  const formatTimeHelper = (m) => {
    const roundedMin = Math.round(m);
    const normalized = (roundedMin % 1440 + 1440) % 1440;
    const h = Math.floor(normalized / 60);
    const min = Math.floor(normalized % 60);
    const ampm = h >= 12 ? "PM" : "AM";
    const displayH = h > 12 ? h - 12 : h === 0 ? 12 : h;
    return `${String(displayH).padStart(2, "0")}:${String(min).padStart(2, "0")} ${ampm}`;
  };
  const regionInfo = getRegionalTradition(locationName);
  const specialEvents = [];
  if (tithiIndex === 10) {
    const regionalEkadashiNote = regionInfo.key === "maharashtra" ? " Observed across Maharashtra with Pandharpur Wari Vitthala-Rakhumai sankirtana." : regionInfo.key === "coastal_karnataka" ? " Observed in Udupi & Karavali temples with Sri Krishna & Madhva Ekadashi parana." : regionInfo.key === "kerala" ? " Observed in Kerala shrines including Guruvayur Ekadashi Vilakku traditions." : regionInfo.key === "tamil_nadu" ? " Observed with Divya Prabandham parayanam & Perumal temple archana." : "";
    specialEvents.push({
      id: `ekadashi_${dateStr}`,
      title: regionInfo.key === "maharashtra" ? `${isShukla ? "Shukla" : "Krishna"} Ekadashi (Pandharpur Wari)` : isShukla ? "Shukla Ekadashi Vrata" : "Krishna Ekadashi Vrata",
      kannadaTitle: isShukla ? "\u0CB6\u0CC1\u0C95\u0CCD\u0CB2 \u0C8F\u0C95\u0CBE\u0CA6\u0CB6\u0CBF \u0CB5\u0CCD\u0CB0\u0CA4" : "\u0C95\u0CC3\u0CB7\u0CCD\u0CA3 \u0C8F\u0C95\u0CBE\u0CA6\u0CB6\u0CBF \u0CB5\u0CCD\u0CB0\u0CA4",
      category: "vrat",
      description: `Sacred fast dedicated to Lord Maha Vishnu. Fasting purifies mind and body.${regionalEkadashiNote}`,
      ritualDos: ["Chant Vishnu Sahasranama", "Observe Phalahara or complete fast", "Light tulasi lamp at dusk"],
      ritualDonts: ["Avoid rice, grains, and heavy oils", "Avoid anger and frivolous arguments"],
      recommendedPuja: "Lord Vishnu Puja with Tulasi leaves and Payasam offering.",
      fastingRules: "Fasting begins at sunrise on Ekadashi and concludes with Parana on Dwadashi morning.",
      roleSuitability: ["general", "business"]
    });
  }
  if (tithiIndex === 12) {
    specialEvents.push({
      id: `pradosh_${dateStr}`,
      title: "Pradosham (Pradosha Vrat)",
      kannadaTitle: "\u0CAA\u0CCD\u0CB0\u0CA6\u0CCB\u0CB7 \u0CB5\u0CCD\u0CB0\u0CA4",
      category: "vrat",
      description: `Twilight worship of Lord Shiva and Nandi for dissolving karmic burdens and anxiety (${regionInfo.badgeLabel}).`,
      ritualDos: ["Perform Shiva Abhishekam during twilight (05:45 PM - 06:45 PM)", "Chant Maha Mrityunjaya Mantra"],
      ritualDonts: ["Avoid eating cooked food during Pradosh kaala"],
      recommendedPuja: "Bilva Patra and milk offering to Shiva Linga.",
      roleSuitability: ["general", "marriage"]
    });
  }
  if (tithiIndex === 3) {
    specialEvents.push({
      id: `chaturthi_${dateStr}`,
      title: regionInfo.key === "maharashtra" && !isShukla ? "Sankashti Chaturthi (Maharashtra Chandrodaya Vrat)" : isShukla ? "Vinayaka Chaturthi" : "Sankashti Ganesha Chaturthi",
      kannadaTitle: isShukla ? "\u0CB5\u0CBF\u0CA8\u0CBE\u0CAF\u0C95 \u0C9A\u0CA4\u0CC1\u0CB0\u0CCD\u0CA5\u0CBF" : "\u0CB8\u0C82\u0C95\u0CB7\u0CCD\u0C9F\u0CB9\u0CB0 \u0C9A\u0CA4\u0CC1\u0CB0\u0CCD\u0CA5\u0CBF",
      category: "festival",
      description: "Invocation of Lord Ganesha for removing hurdles in ventures, trade, and marriage proposals.",
      ritualDos: ["Offer 21 blades of Durva grass and Modaks to Ganesha", "Chant Sankata Nashana Ganesha Stotram"],
      ritualDonts: ["Do not start aggressive confrontations"],
      recommendedPuja: "Lord Ganesha Archana and Arghya at Moonrise.",
      roleSuitability: ["business", "marriage", "general"]
    });
  }
  if (tithiIndex === 5 && isShukla && (regionInfo.key === "coastal_karnataka" || regionInfo.key === "tamil_nadu")) {
    specialEvents.push({
      id: `shashthi_${dateStr}`,
      title: regionInfo.key === "coastal_karnataka" ? "Subrahmanya Shashti Vrata (Karavali Tradition)" : "Skanda / Sashti Viratham (Murugan Worship)",
      kannadaTitle: "\u0CB8\u0CC1\u0CAC\u0CCD\u0CB0\u0CB9\u0CCD\u0CAE\u0CA3\u0CCD\u0CAF \u0CB7\u0CB7\u0CCD\u0CA0\u0CBF \u0CB5\u0CCD\u0CB0\u0CA4",
      category: "vrat",
      description: "Regional observance dedicated to Lord Subramanya / Kartikeya for courage, family protection, and Sarpa Dosha shanti.",
      ritualDos: ["Chant Subramanya Bhujangam or Kanda Sashti Kavasam", "Offer panchamrita & tender coconut"],
      ritualDonts: ["Avoid harsh speech and non-sattvic food"],
      recommendedPuja: "Lord Subramanya / Murugan Abhishekam and lamp offering.",
      roleSuitability: ["general", "marriage"]
    });
  }
  if (lunarCycleDay === 14) {
    specialEvents.push({
      id: `purnima_${dateStr}`,
      title: regionInfo.key === "north_india" ? "Purnima (Satyanarayana Katha & Snan-Daan)" : "Purnima (Satyanarayana Vrata)",
      kannadaTitle: "\u0CAA\u0CC2\u0CB0\u0CCD\u0CA3\u0CBF\u0CAE\u0CBE - \u0CB6\u0CCD\u0CB0\u0CC0 \u0CB8\u0CA4\u0CCD\u0CAF\u0CA8\u0CBE\u0CB0\u0CBE\u0CAF\u0CA3 \u0CAA\u0CC2\u0C9C\u0CC6",
      category: "festival",
      description: `Radiant Full Moon day. Supreme day for family harmony, wealth invocation, and Satyanarayana Katha (${regionInfo.shortTag}).`,
      ritualDos: ["Sri Satyanarayana Vrata Katha recitation", "Charity of white grains/milk to the needy", "Light lamps at temple"],
      ritualDonts: ["Avoid negative speech and greed"],
      recommendedPuja: "Sri Satyanarayana Swamy Puja and Sheera Prasadam distribution.",
      roleSuitability: ["general", "business", "marriage"]
    });
  }
  if (lunarCycleDay === 29) {
    specialEvents.push({
      id: `amavasya_${dateStr}`,
      title: regionInfo.key === "kerala" ? "Amavasya / Karkidaka Vavu Bali Tarpanam" : "Amavasya (Pitru Tarpan & Shanti)",
      kannadaTitle: "\u0C85\u0CAE\u0CBE\u0CB5\u0CBE\u0CB8\u0CCD\u0CAF\u0CC6 - \u0CAA\u0CBF\u0CA4\u0CC3 \u0CA4\u0CB0\u0CCD\u0CAA\u0CA3",
      category: "vrat",
      description: "New Moon day sacred for paying gratitude to ancestors (Pitrus) and grounding self.",
      ritualDos: ["Offer water with sesame seeds (Tarpanam) for ancestors", "Feed cows and crows with reverence"],
      ritualDonts: ["Avoid starting new commercial ventures or weddings today"],
      recommendedPuja: "Pitru Gayatri chant and Shiva prayer.",
      roleSuitability: ["general"]
    });
  }
  const isGoodBusinessDay = yogaItem.nature === "Shubha" && nakshatraItem.nature !== "Ugra" && karanaItem.nature !== "Vishti";
  const businessSuitability = {
    rating: isGoodBusinessDay ? "Excellent" : "Caution",
    reason: isGoodBusinessDay ? `Today's ${nakshatraItem.name} nakshatra with ${yogaItem.name} yoga supports transactions, wealth circulation, and new venture planning.` : `Today carries ${yogaItem.name} yoga and ${karanaItem.name} karana; restrict financial commitments to essential operations.`,
    recommendedActions: isGoodBusinessDay ? ["Sign contracts during Abhijit Muhurta or Labh Choghadiya", "Stock purchases and vendor negotiations", "Launch commercial promotions"] : ["Review accounts and audit records", "Avoid heavy speculative trading", "Execute internal planning instead of public rollouts"],
    contractSigningWindow: isGoodBusinessDay ? `${formatTimeHelper(abhijitStart)} - ${formatTimeHelper(abhijitEnd)} (Abhijit)` : "10:30 AM - 12:00 PM (Shubh Choghadiya)"
  };
  const isVivahaDay = nakshatraItem.vivaha && isShukla && tithiIndex !== 3 && tithiIndex !== 8 && tithiIndex !== 13 && karanaItem.nature !== "Vishti";
  const marriageSuitability = {
    isVivahaMuhurta: isVivahaDay,
    muhurtaWindow: isVivahaDay ? "09:20 AM - 11:15 AM (Vrishabha Lagna)" : void 0,
    lagna: isVivahaDay ? "Vrishabha / Mithuna Lagna" : void 0,
    nakshatraSuitability: nakshatraItem.vivaha ? `${nakshatraItem.name} is an approved, highly auspicious Vivaha Nakshatra conferring marital fidelity and progeny.` : `${nakshatraItem.name} is classified as ${nakshatraItem.nature} and is traditionally avoided for solemnizing marriages.`,
    doshaAlerts: karanaItem.nature === "Vishti" ? ["Bhadra/Vishti Karana present: Avoid solemnizing vows during this span"] : isVivahaDay ? ["No major planetary combustion (Shukra/Guru Astha) detected"] : ["Ensure Janma Kundali matching with temple priest"]
  };
  const generalGuidance = {
    dailyDevotion: `Worship ${tithiInfo.deity} in the morning and offer arghya to Surya Deva for vitality.`,
    mantraOfDay: `Om Namo Narayanaya | Om Namah Shivaya`,
    recommendedCharity: dayOfWeek === 4 ? "Donate yellow lentils/bananas to seekers" : dayOfWeek === 1 ? "Offer milk or white flowers" : "Feed stray animals and provide clean water"
  };
  const sunLon = sidereal.sunSiderealLong;
  const isUttarayana = sunLon >= 270 || sunLon < 90;
  const ayanaStr = isUttarayana ? "Uttarayana" : "Dakshinayana";
  const rituNames = ["Vasanta Ritu", "Grishma Ritu", "Varsha Ritu", "Sharad Ritu", "Hemanta Ritu", "Shishira Ritu"];
  const rituIdx = Math.floor((sunLon - 330 + 360) % 360 / 60) % 6;
  const rituStr = rituNames[rituIdx] || "Sharad Ritu";
  const samvatYear = month < 2 || month === 2 && day < 19 ? year - 1 : year;
  const samvatName = samvatYear >= 2027 ? "Plavanga Nama Samvatsara" : samvatYear === 2026 ? "Parabhava Nama Samvatsara" : samvatYear === 2025 ? "Vishwavasu Nama Samvatsara" : "Krodhi Nama Samvatsara";
  const amantaMasas = [
    "Chaitra",
    "Vaishakha",
    "Jyeshtha",
    "Ashadha",
    "Shravana",
    "Bhadrapada",
    "Ashwina",
    "Kartika",
    "Margashirsha",
    "Pushya",
    "Magha",
    "Phalguna"
  ];
  const sunMasaIdx = (Math.floor(sunLon / 30) + 1) % 12;
  const amantaMasa = amantaMasas[sunMasaIdx];
  const purnimantaMasa = amantaMasas[(sunMasaIdx + (lunarCycleDay >= 15 ? 1 : 0)) % 12];
  const moonTimes = calculateMoonTimes(date, effectiveLat, effectiveLng, effectiveTzOffset);
  const udupiExtras = getUdupiPanchangaExtras({
    dayOfWeek,
    sunriseMin: sunTimes.sunriseMin,
    sunsetMin: sunTimes.sunsetMin,
    tithiNumber: tithiInfo.number,
    nakshatraName: nakshatraInfo.name,
    moonRashiIndex,
    sunLongitudeDeg: sidereal.sunSiderealLong
  });
  return {
    id,
    dateStr,
    location: locationName,
    sunrise: sunTimes.sunriseStr,
    sunset: sunTimes.sunsetStr,
    moonrise: moonTimes.moonriseStr,
    moonset: moonTimes.moonsetStr,
    sunSign: VEDIC_RASHIS_ENGLISH_LIST[sunRashiIndex] || "Kanya (Virgo)",
    moonSign: VEDIC_RASHIS_LIST[moonRashiIndex] || "Vrishabha",
    moonLongitudeDeg: Math.round(zodiac.longitude * 1e3) / 1e3,
    ayanamshaDeg: Math.round(sidereal.ayanamsha * 1e4) / 1e4,
    rashiDegree: Math.round(zodiac.rashiDegree * 100) / 100,
    moonRashiTransition: {
      currentRashi: VEDIC_RASHIS_LIST[transitions.currentRashiIndex] || zodiac.sanskritRashi,
      nextRashi: VEDIC_RASHIS_LIST[transitions.nextRashiIndex] || "Mithuna",
      transitionTime: transitions.rashiTransitionTime,
      ghatiVighati: transitions.rashiTransitionGhatiVighati,
      crossesToday: transitions.crossesRashiToday
    },
    ayanamsha: "Lahiri",
    samvat: `${samvatName}, ${ayanaStr}, ${rituStr}`,
    masa: `${amantaMasa} (Amanta) / ${purnimantaMasa} (Purnimanta)`,
    vara: varaItem.name,
    varaKannada: varaItem.kannada,
    tithi: tithiInfo,
    nakshatra: nakshatraInfo,
    yoga: yogaInfo,
    karana: karanaInfo,
    shubhaTimings: {
      abhijit: dayOfWeek === 3 ? `${formatTimeHelper(abhijitStart)} - ${formatTimeHelper(abhijitEnd)} (Budhavara modified)` : `${formatTimeHelper(abhijitStart)} - ${formatTimeHelper(abhijitEnd)}`,
      brahmaMuhurta: `${formatTimeHelper(sunTimes.sunriseMin - 96)} - ${formatTimeHelper(sunTimes.sunriseMin - 48)}`,
      amritKaal: "02:15 PM - 03:45 PM",
      vijayaMuhurta: "02:10 PM - 02:58 PM",
      godhuliMuhurta: `${formatTimeHelper(sunTimes.sunsetMin - 15)} - ${formatTimeHelper(sunTimes.sunsetMin + 15)}`
    },
    ashubhaTimings: {
      ...ashubha,
      durMuhurta: udupiExtras.durMuhurtas.join(", ") || ashubha.durMuhurta
    },
    dayChoghadiya,
    specialEvents,
    businessSuitability,
    marriageSuitability,
    generalGuidance,
    ...udupiExtras
  };
}
function getUdupiPanchangaExtras(params) {
  const { dayOfWeek, sunriseMin, sunsetMin, tithiNumber, nakshatraName, moonRashiIndex, sunLongitudeDeg } = params;
  const fmt = (totalMin) => {
    const norm = (Math.round(totalMin) % 1440 + 1440) % 1440;
    const h = Math.floor(norm / 60);
    const m = Math.floor(norm % 60);
    const ampm = h >= 12 ? "PM" : "AM";
    const dh = h > 12 ? h - 12 : h === 0 ? 12 : h;
    return `${String(dh).padStart(2, "0")}:${String(m).padStart(2, "0")} ${ampm}`;
  };
  const span = (s, e) => `${fmt(s)} - ${fmt(e)}`;
  const dayMuhurta = (sunsetMin - sunriseMin) / 15;
  const durSlotsByDay = {
    0: [14],
    // Sun: 14th
    1: [9, 12],
    // Mon: 9th & 12th
    2: [4],
    // Tue: 4th (+ night 7th)
    3: [8],
    // Wed: 8th
    4: [6, 13],
    // Thu: 6th & 13th
    5: [4, 9],
    // Fri: 4th & 9th
    6: [1, 2]
    // Sat: 1st & 2nd
  };
  const durMuhurtas = (durSlotsByDay[dayOfWeek] || [8]).map(
    (slot) => span(sunriseMin + (slot - 1) * dayMuhurta, sunriseMin + slot * dayMuhurta)
  );
  const gowriDaySeq = {
    0: ["Udvega", "Amrita", "Roga", "Labha", "Dhana", "Shubha", "Visha", "Kalaha"],
    1: ["Amrita", "Roga", "Labha", "Dhana", "Shubha", "Visha", "Kalaha", "Udvega"],
    2: ["Roga", "Labha", "Dhana", "Shubha", "Visha", "Kalaha", "Udvega", "Amrita"],
    3: ["Labha", "Dhana", "Shubha", "Visha", "Kalaha", "Udvega", "Amrita", "Roga"],
    4: ["Dhana", "Shubha", "Visha", "Kalaha", "Udvega", "Amrita", "Roga", "Labha"],
    5: ["Roga", "Jwara", "Amrita", "Kalaha", "Labha", "Shubha", "Dhana", "Labha"],
    6: ["Visha", "Kalaha", "Udvega", "Amrita", "Roga", "Labha", "Dhana", "Shubha"]
  };
  const gowriNightSeq = {
    0: ["Shubha", "Amrita", "Kalaha", "Roga", "Dhana", "Labha", "Visha", "Udvega"],
    1: ["Kalaha", "Dhana", "Roga", "Labha", "Visha", "Amrita", "Udvega", "Shubha"],
    2: ["Udvega", "Roga", "Labha", "Visha", "Amrita", "Kalaha", "Dhana", "Shubha"],
    3: ["Roga", "Labha", "Visha", "Amrita", "Kalaha", "Dhana", "Shubha", "Udvega"],
    4: ["Amrita", "Kalaha", "Dhana", "Shubha", "Udvega", "Roga", "Labha", "Visha"],
    5: ["Amrita", "Jwara", "Kalaha", "Labha", "Shubha", "Dhana", "Amrita", "Visha"],
    6: ["Dhana", "Shubha", "Amrita", "Kalaha", "Roga", "Labha", "Visha", "Udvega"]
  };
  const dayStep = (sunsetMin - sunriseMin) / 8;
  const nightStep = (1440 - (sunsetMin - sunriseMin)) / 8;
  const gowriDay = (gowriDaySeq[dayOfWeek] || gowriDaySeq[0]).map((label, i) => ({
    label,
    time: span(sunriseMin + i * dayStep, sunriseMin + (i + 1) * dayStep)
  }));
  const gowriNight = (gowriNightSeq[dayOfWeek] || gowriNightSeq[0]).map((label, i) => ({
    label,
    time: span(sunsetMin + i * nightStep, sunsetMin + (i + 1) * nightStep)
  }));
  const HORA_PLANETS = ["Surya (Ravi)", "Shukra", "Budha", "Chandra", "Shani", "Guru", "Kuja"];
  const dayStartPlanetIdx = [0, 3, 6, 2, 5, 1, 4][dayOfWeek];
  const dayHoraLen = (sunsetMin - sunriseMin) / 12;
  const nightHoraLen = (1440 - (sunsetMin - sunriseMin)) / 12;
  const horaSchedule = Array.from({ length: 24 }, (_, idx) => {
    const planet = HORA_PLANETS[(dayStartPlanetIdx + idx) % 7];
    const start = idx < 12 ? sunriseMin + idx * dayHoraLen : sunsetMin + (idx - 12) * nightHoraLen;
    const end = idx < 12 ? sunriseMin + (idx + 1) * dayHoraLen : sunsetMin + (idx - 11) * nightHoraLen;
    return { hourIndex: idx + 1, period: idx < 12 ? "Day" : "Night", planet, time: span(start, end) };
  });
  const weekdayNum = dayOfWeek + 1;
  const agniRem = (tithiNumber + weekdayNum + 1) % 4;
  const agniVasa = agniRem === 0 || agniRem === 3 ? "Prithvi (Auspicious for Homa)" : agniRem === 1 ? "Akasha (Avoid Homa)" : "Patala (Avoid Homa)";
  const chandraVasa = [0, 4, 8].includes(moonRashiIndex) ? "East" : [1, 5, 9].includes(moonRashiIndex) ? "South" : [2, 6, 10].includes(moonRashiIndex) ? "West" : "North";
  const dishaShoola = ["West", "East", "North", "North", "South", "West", "East"][dayOfWeek];
  const rahukalaVasa = ["North", "North-West", "West", "South-West", "South", "South-East", "East"][dayOfWeek];
  const ashtamaRashiIdx = (moonRashiIndex + 7) % 12;
  const startPadaGlobal = ashtamaRashiIdx * 9;
  const chandrashtamaPadas = [];
  for (let p = 0; p < 9; p++) {
    const gPada = startPadaGlobal + p;
    const nIdx = Math.floor(gPada / 4) % 27;
    const padaNum = gPada % 4 + 1;
    chandrashtamaPadas.push(`${NAKSHATRAS[nIdx].name} Pada ${padaNum}`);
  }
  const sarvarthaMap = {
    0: ["Ashwini", "Pushya", "Uttara Phalguni", "Hasta", "Mula", "Uttara Ashadha", "Uttara Bhadrapada"],
    1: ["Rohini", "Mrigashira", "Pushya", "Anuradha", "Shravana"],
    2: ["Ashwini", "Krittika", "Ashlesha", "Uttara Bhadrapada"],
    3: ["Krittika", "Rohini", "Mrigashira", "Hasta", "Anuradha"],
    4: ["Ashwini", "Punarvasu", "Pushya", "Anuradha", "Revati"],
    5: ["Ashwini", "Punarvasu", "Anuradha", "Shravana", "Revati"],
    6: ["Rohini", "Swati"]
  };
  const hasSarvarthaSiddhi = (sarvarthaMap[dayOfWeek] || []).includes(nakshatraName);
  const dravidaSolarDay = Math.floor(sunLongitudeDeg % 30) + 1;
  return {
    durMuhurtas,
    gowriDay,
    gowriNight,
    horaSchedule,
    agniVasa,
    chandraVasa,
    dishaShoola,
    rahukalaVasa,
    chandrashtamaRashi: VEDIC_RASHIS_LIST[ashtamaRashiIdx],
    chandrashtamaPadas,
    hasSarvarthaSiddhi,
    dravidaSolarDay
  };
}
function formatDateDDMMYYYY(input) {
  if (!input) return "";
  if (input instanceof Date) {
    if (isNaN(input.getTime())) return "";
    const dd = String(input.getDate()).padStart(2, "0");
    const mm = String(input.getMonth() + 1).padStart(2, "0");
    const yyyy = input.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }
  const trimmed = String(input).trim();
  const isoMatch = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (isoMatch) {
    return `${isoMatch[3].padStart(2, "0")}/${isoMatch[2].padStart(2, "0")}/${isoMatch[1]}`;
  }
  const dmyMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (dmyMatch) {
    return `${dmyMatch[1].padStart(2, "0")}/${dmyMatch[2].padStart(2, "0")}/${dmyMatch[3]}`;
  }
  const parsed = new Date(trimmed);
  if (!isNaN(parsed.getTime())) {
    const dd = String(parsed.getDate()).padStart(2, "0");
    const mm = String(parsed.getMonth() + 1).padStart(2, "0");
    const yyyy = parsed.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }
  return trimmed;
}
var AMRITA_SIDDHI_MAP = {
  0: ["Hasta"],
  // Sunday + Hasta
  1: ["Mrigashira", "Shravana"],
  // Monday + Mrigashira / Shravana
  2: ["Ashwini"],
  // Tuesday + Ashwini
  3: ["Anuradha"],
  // Wednesday + Anuradha
  4: ["Pushya"],
  // Thursday + Pushya
  5: ["Revati"],
  // Friday + Revati
  6: ["Rohini"]
  // Saturday + Rohini
};
function formatTithiWithPaksha(tithiName, paksha) {
  const cleanName = String(tithiName || "").trim().replace(/^(Shukla|Krishna)\s+(Shukla|Krishna)\b/i, "$1");
  const cleanPaksha = String(paksha || "").trim();
  if (!cleanName) return cleanPaksha ? `${cleanPaksha} Paksha` : "Tithi";
  if (!cleanPaksha) return cleanName;
  if (/^(shukla|krishna)\b/i.test(cleanName) || /\b(purnima|amavasya)\b/i.test(cleanName)) {
    return cleanName;
  }
  return `${cleanPaksha} ${cleanName}`;
}
function buildMonthlyPanchangSummary(startDate, living, daysCount = 30) {
  const results = [];
  const base = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate(), 12, 0, 0);
  for (let i = 0; i < daysCount; i++) {
    const d = new Date(base.getTime());
    d.setDate(base.getDate() + i);
    const p = generateDailyPanchanga(
      d,
      living.location || "Bengaluru Urban, Karnataka",
      living.latitude ?? 12.9716,
      living.longitude ?? 77.5946,
      living.tzOffsetHours
    );
    const dayOfWeek = d.getDay();
    const amritaSiddhi = (AMRITA_SIDDHI_MAP[dayOfWeek] || []).includes(p.nakshatra.name);
    results.push({
      date: formatDateDDMMYYYY(p.dateStr),
      isoDate: p.dateStr,
      vara: p.vara,
      tithi: formatTithiWithPaksha(p.tithi.name, p.tithi.paksha),
      paksha: p.tithi.paksha,
      tithiEndTime: p.tithi.endTime,
      nakshatra: p.nakshatra.name,
      nakshatraEndTime: p.nakshatra.endTime,
      yoga: p.yoga.name,
      karana: p.karana.name,
      sunrise: p.sunrise,
      sunset: p.sunset,
      abhijitMuhurta: p.shubhaTimings.abhijit,
      rahuKalam: p.ashubhaTimings.rahuKalam,
      gulikaKalam: p.ashubhaTimings.gulikaKalam,
      moonSign: p.moonSign,
      agniVasa: p.agniVasa || "Prithvi (Earth - Auspicious for Homa)",
      chandraVasa: p.chandraVasa || "",
      sarvarthaSiddhi: Boolean(p.hasSarvarthaSiddhi),
      amritaSiddhi,
      specialEvents: Array.isArray(p.specialEvents) ? p.specialEvents.map((e) => e.title).filter(Boolean) : []
    });
  }
  return results;
}
function varaMatches(varaRaw, targetDay) {
  const v = String(varaRaw || "").toLowerCase();
  switch (targetDay) {
    case "Saturday":
      return /saturday|shanivara|shani/.test(v);
    case "Sunday":
      return /sunday|ravivara|ravi/.test(v);
    case "Monday":
      return /monday|somavara|soma/.test(v);
    case "Tuesday":
      return /tuesday|mangalavara|mangala/.test(v);
    case "Wednesday":
      return /wednesday|budhavara|budha/.test(v);
    case "Thursday":
      return /thursday|guruvara|guru/.test(v);
    case "Friday":
      return /friday|shukravara|shukra/.test(v);
  }
}
function detectWeekdayPujaFilter(qLower) {
  if (/\b(?:saturday|sat|shanivara|shaniwara|shani|shaneeswara|shanaischara)\b|ಶನಿವಾರ|ಶನಿ|शनिवार|शनि|சனி|శనివారం|శని|ശനി/.test(qLower)) {
    return {
      weekday: "Saturday",
      ritualLabel: "Shani Puja Muhurta",
      templeTimings: "Morning 06:30 AM \u2013 08:30 AM or Evening Pradosha / Sandhya Kaala 06:00 PM \u2013 08:00 PM",
      ritualTip: "Light a sesame oil (Til Taila) lamp and offer black sesame / blue flowers at Navagraha or Shani shrine.",
      rahuNote: "Strictly avoid Saturday Rahu Kalam (09:00 AM \u2013 10:30 AM)."
    };
  }
  if (/\b(?:monday|mon|somavara|soma|shiva|mahadev|bholenath)\b|ಸೋಮವಾರ|ಶಿವ|सोमवार|शिव|திங்கள்|சிவன்|సోమవారం|శివ|തിങ്കൾ|ശിവൻ/.test(qLower) && !/shivaratri|pradosh|sath?yanarayana|satya\s*narayana|sathya\s*narayana/.test(qLower)) {
    return {
      weekday: "Monday",
      ritualLabel: "Lord Shiva Temple Pooja (Somavara)",
      templeTimings: "Morning 06:00 AM \u2013 08:00 AM (Rudrabhishekam) or Evening Sandhya 06:00 PM \u2013 07:30 PM",
      ritualTip: "Offer Bilva leaves, raw milk, and chant Om Namah Shivaya calmly.",
      rahuNote: "Avoid Monday Rahu Kalam (07:30 AM \u2013 09:00 AM)."
    };
  }
  if (/\b(?:tuesday|tue|mangalavara|mangal|hanuman|anjaney|anjaneeya|durga|subrahmanya|karthikeya)\b|ಮಂಗಳವಾರ|ಹನುಮಾನ್|ದುರ್ಗೆ|मंगलवार|हनुमान|दुर्गा|செவ்வாய்|அனுமன்|మంగళవారం|హనుమాన్|ചൊവ്വ/.test(qLower)) {
    return {
      weekday: "Tuesday",
      ritualLabel: "Hanuman / Durga Temple Pooja (Mangalavara)",
      templeTimings: "Morning 06:30 AM \u2013 08:30 AM or Evening Sandhya 06:00 PM \u2013 08:00 PM",
      ritualTip: "Recite Hanuman Chalisa or light a lemon/ghee lamp for Sri Durga.",
      rahuNote: "Avoid Tuesday Rahu Kalam (03:00 PM \u2013 04:30 PM)."
    };
  }
  if (/\b(?:wednesday|wed|budhavara|budha|ganesha|ganapathi|ganapati|vishnu|krishna|venkateshwara|vitthala)\b|ಬುಧವಾರ|ಗಣಪತಿ|ವಿಷ್ಣು|बुधवार|गणेश|विष्णु|புதன்|விநாயகர்|బుధవారం|వినాయక|బుధ|ബുധൻ/.test(qLower) && !/ganahoma|gana\s*homa|gonnahoma|ganapati|ganapathi|ganesh|chaturthi|sankashti|sath?yanarayana/.test(qLower)) {
    return {
      weekday: "Wednesday",
      ritualLabel: "Ganesha / Vishnu Temple Pooja (Budhavara)",
      templeTimings: "Morning 06:30 AM \u2013 08:30 AM or Evening Sandhya 06:00 PM \u2013 07:30 PM",
      ritualTip: "Offer green Durva grass to Lord Ganesha or Tulasi leaves to Lord Vishnu.",
      rahuNote: "Avoid Wednesday Rahu Kalam (12:00 PM \u2013 01:30 PM)."
    };
  }
  if (/\b(?:thursday|thu|guruvara|brihaspati|sai\s*baba|dattatreya|raghavendra|dakshinamurthy)\b|ಗುರುವಾರ|ಗುರು|ಸಾಯಿ|ರಾಘವೇಂದ್ರ|गुरुवार|बृहस्पति|साईं|வியாழன்|గురువారం|సాయి|വ്യാഴം/.test(qLower) && !/sath?yanarayana/.test(qLower)) {
    return {
      weekday: "Thursday",
      ritualLabel: "Guru / Sai / Dattatreya / Raghavendra Pooja (Guruvara)",
      templeTimings: "Morning 06:30 AM \u2013 08:30 AM or Evening Arati 06:00 PM \u2013 08:00 PM",
      ritualTip: "Offer yellow flowers, chana dal, or butter lamps with Guru stotram.",
      rahuNote: "Avoid Thursday Rahu Kalam (01:30 PM \u2013 03:00 PM)."
    };
  }
  if (/\b(?:friday|fri|shukravara|shukra|lakshmi|devi|lalita|amman|chamundeshwari|mookambika)\b|ಶುಕ್ರವಾರ|ಲಕ್ಷ್ಮೀ|ದೇವಿ|शुक्रवार|लक्ष्मी|देवी|வெள்ளி|அம்மன்|லக்ஷ்மி|శుక్రవారం|లక్ష్మి|దేవి|വെള്ളി/.test(qLower) && !/sath?yanarayana/.test(qLower)) {
    return {
      weekday: "Friday",
      ritualLabel: "Devi / Maha Lakshmi Temple Pooja (Shukravara)",
      templeTimings: "Morning 06:30 AM \u2013 08:30 AM or Evening Twilight 05:30 PM \u2013 07:30 PM",
      ritualTip: "Light a cow ghee deepa and recite Sri Suktam or Lalita Sahasranama.",
      rahuNote: "Avoid Friday Rahu Kalam (10:30 AM \u2013 12:00 PM)."
    };
  }
  if (/\b(?:sunday|sun|ravivara|ravi|surya|aditya)\b|ಭಾನುವಾರ|ಸೂರ್ಯ|रविवार|सूर्य|ஞாயிறு|சூரியன்|ఆదివారం|సూర్య|ഞായർ/.test(qLower)) {
    return {
      weekday: "Sunday",
      ritualLabel: "Surya Bhagavan / Aditya Pooja (Ravivara)",
      templeTimings: "Sunrise Arghya 06:15 AM \u2013 07:45 AM or Morning 08:00 AM \u2013 10:00 AM",
      ritualTip: "Offer water (Surya Arghya) in copper vessel and recite Aditya Hridayam.",
      rahuNote: "Avoid Sunday Rahu Kalam (04:30 PM \u2013 06:00 PM)."
    };
  }
  return null;
}
function detectTithiVrataFilter(qLower) {
  if (/ekadashi|ekadasi|ಏಕಾದಶಿ|एकादशी|ஏகாதசி|ఏకాదశి|ഏകാദശി/.test(qLower)) {
    return {
      id: "ekadashi",
      label: "Ekadashi Vrata & Vishnu Pooja",
      matchTithi: (t) => t.includes("ekadashi"),
      pujaTiming: "Morning after Sunrise (06:30 AM \u2013 09:00 AM) or Vishnu Sahasranama in Evening Sandhya (Parana on Dwadashi morning)"
    };
  }
  if (/pradosh|trayodashi|ಪ್ರದೋಷ|ತ್ರಯೋದಶಿ|प्रदोष|त्रयोदशी|பிரதோஷ|திரயோதசி|ప్రదోష|త్రయోదశి|പ്രദോഷം/.test(qLower)) {
    return {
      id: "pradosham",
      label: "Pradosham (Trayodashi Shiva Pooja)",
      matchTithi: (t) => t.includes("trayodashi"),
      pujaTiming: "Evening Pradosha Kaala (1.5 hrs around Sunset ~05:45 PM \u2013 07:30 PM)"
    };
  }
  if (/sankashti|chaturthi|vinayaka\s*chaturthi|ಚತುರ್ಥಿ|ಸಂಕಷ್ಟಿ|संकष्टी|चतुर्थी|சங்கடஹர|சதுர்த்தி|సంకటహర|చతుర్థి|ചതുർത്ഥി/.test(qLower)) {
    const wantsSankashti = /sankashti|ಸಂಕಷ್ಟಿ|संकष्टी|சங்கடஹர|సంకటహర/.test(qLower);
    return {
      id: "chaturthi",
      label: wantsSankashti ? "Sankashti Chaturthi (Ganapati Pooja)" : "Chaturthi & Ganapati Pooja",
      matchTithi: (t) => wantsSankashti ? t.includes("krishna") && t.includes("chaturthi") : t.includes("chaturthi"),
      pujaTiming: wantsSankashti ? "Evening Moonrise Arghya & Ganapati Abhisheka (~07:00 PM \u2013 09:00 PM) or Morning outside Rahu Kalam" : "Morning (06:30 AM \u2013 09:00 AM) or Abhijit Muhurta (avoiding Rahu Kalam)"
    };
  }
  if (/purnima|pournami|full\s*moon|ಹುಣ್ಣಿಮೆ|ಪೌರ್ಣಮಿ|पूर्णिमा|பௌர்ணமி|పౌర్ణమి|పూర్ణిమ|പൗർണ്ണമി/.test(qLower) && !/sath?yanarayana|satya\s*narayana|sathya\s*narayana/.test(qLower)) {
    return {
      id: "purnima",
      label: "Purnima / Satyanarayana Puja Muhurta",
      matchTithi: (t) => t.includes("purnima"),
      pujaTiming: "Morning Shubha Window / Abhijit or Evening Godhuli Sandhya (05:45 PM \u2013 08:00 PM)"
    };
  }
  if (/amavasya|amavasai|new\s*moon|pitru|tarpana|ಅಮಾವಾಸ್ಯೆ|अमावस्या|அமாவாசை|అమావాస్య|അമാവാസി/.test(qLower)) {
    return {
      id: "amavasya",
      label: "Amavasya & Pitru Tarpana",
      matchTithi: (t) => t.includes("amavasya"),
      pujaTiming: "Morning Pitru Tarpana (07:00 AM \u2013 10:30 AM) or Evening Sesame Lamp (outside Rahu Kalam)"
    };
  }
  if (/shivaratri|masik\s*shivaratri|chaturdashi|ಶಿವರಾತ್ರಿ|ಚತುರ್ದಶಿ|शिवरात्रि|चतुर्दशी|சிவராத்திரி|சதுர்தசி|శివరాత్రి|ചതുർദ്ദശി/.test(qLower)) {
    return {
      id: "chaturdashi",
      label: "Masik Shivaratri (Chaturdashi)",
      matchTithi: (t) => t.includes("chaturdashi"),
      pujaTiming: "Evening Pradosha / Nishita Kaala (~07:30 PM \u2013 11:30 PM) or Morning Rudrabhishekam"
    };
  }
  if (/shashti|sashti|skanda\s*shashti|ಷಷ್ಠಿ|षष्ठी|சஷ்டி|షష్ఠి|ഷഷ്ഠി/.test(qLower)) {
    return {
      id: "shashti",
      label: "Subrahmanya / Skanda Shashti",
      matchTithi: (t) => t.includes("shashti"),
      pujaTiming: "Morning 06:30 AM \u2013 09:00 AM (Subrahmanya Abhisheka / Kavacham) outside Rahu Kalam"
    };
  }
  return null;
}
function parseDDMMYYYYKey(text) {
  const match = String(text || "").match(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/);
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  if (!day || !month || !year) return null;
  return year * 1e4 + month * 100 + day;
}
function sortSuggestionsChronologically(items) {
  if (!Array.isArray(items) || items.length <= 1) return Array.isArray(items) ? items : [];
  const indexed = items.map((text, idx) => ({
    text: String(text || "").trim(),
    idx,
    dateKey: parseDDMMYYYYKey(String(text || ""))
  }));
  const dateItems = indexed.filter((item) => item.dateKey !== null).sort((a, b) => a.dateKey - b.dateKey);
  let dateCursor = 0;
  return indexed.map((item) => {
    if (item.dateKey !== null) {
      const next = dateItems[dateCursor++];
      return next ? next.text : item.text;
    }
    return item.text;
  });
}
function findAuspiciousDatesInMonth(entries, query, limit = 5, personal) {
  const q = String(query || "").toLowerCase();
  const weekdayFilter = detectWeekdayPujaFilter(q);
  const tithiFilter = detectTithiVrataFilter(q);
  const isSatyanarayana = /sath?yanarayana|satya\s*narayana|sathya\s*narayana|ಸತ್ಯನಾರಾಯಣ|सत्यनारायण|സത്യനാരായണ|சத்யநாராயண|సత్యనారాయణ/.test(q);
  const isGanahoma = /ganahoma|gana\s*homa|gonnahoma|ganapati|ganapathi|ganesh|sankashti|vinayaka|ಗಣಹೋಮ|ಗಣಪತಿ|गणहोम|गणपति|ഗണഹോമ|கணஹோம|గణహోమ/.test(q);
  const isPurnimaQuery = /purnima|pournami|full\s*moon|ಹುಣ್ಣಿಮೆ|ಪೌರ್ಣಮಿ|पूर्णिमा|പൗർണ്ണമി|பௌர்ணமி|పౌర్ణమి|పూర్ణిమ/.test(q);
  const isRudra = /rudra|mrityunjaya|pradosh|shiva|ರುದ್ರ|ಮೃತ್ಯುಂಜಯ|ಪ್ರದೋಷ|रुद्र|महामृत्युंजय|प्रदोष|രുദ്ര|പ്രദോഷം|ருத்ர|பிரதோஷம்|రుద్ర|ప్రదోషం/.test(q);
  const isEkadashi = /ekadashi|ekadasi|fast|vrata|vrath|ಉಪವಾಸ|ಏಕಾದಶಿ|ವ್ರತ|एकादशी|व्रत|उपवास|ഏകാദശി|വ്രതം|ஏகாதசி|விரதம்|ఏకాదశి|వ్రతం/.test(q);
  const isAmavasya = /amavasya|new\s*moon|pitru|tarpana|ಅಮಾವಾಸ್ಯೆ|अमावस्या|അമാവാസി|அமாவாசை|అమావాస్య/.test(q);
  const isChaturthi = /chaturthi|sankashti|ಚತುರ್ಥಿ|ಸಂಕಷ್ಟಿ|चतुर्थी|संकष्टी|ചതുർത്ഥി|சதுர்த்தி|చతుర్థి/.test(q);
  const isHoma = isGanahoma || isRudra || /homa|homam|havan|yajna|ayushya|navagraha|chandi|durga|sudarshana|dhanvantari|ಹೋಮ|होम|हवन|ഹോമം|ஹோமம்|హోమం/.test(q);
  const isGriha = !isSatyanarayana && !isGanahoma && /\b(?:griha\s*pravesh(?:a|am)?|house\s*warming|housewarming|new\s*house|new\s*home|entering\s+(?:a\s+|our\s+|my\s+)?new\s*(?:house|home)|vastu\s*(?:puja|pooja|shanti|homa))\b|ಗೃಹಪ್ರವೇಶ|ಗೃಹ\s*ಪ್ರವೇಶ|गृहप्रवेश|गृह\s*प्रवेश|ഗൃഹപ്രവേശം|പുതുമന|புதுமனை|கிரகப்பிரவேசம்|గృహప్రవేశం/.test(q);
  const isTravel = /travel|journey|trip|fly|train|drive|tour|disha|yatra|ಪ್ರಯಾಣ|यात्रा|യാത്ര|பயணம்|ప్రయాణం/.test(q);
  const isHaircut = /haircut|hair\s*cut|shave|groom|nail|kshaur|barber|salon|ಕೂದಲು|ಕ್ಷೌರ|बाल|मुंडन|ക്ഷൗരം|முடி|క్షౌరం/.test(q);
  const isFinanceOrContract = /contract|sign|agreement|invest|gold|silver|share|stock|shop|business|launch|trade|property|land|buy|purchase|ಒಪ್ಪಂದ|ಹೂಡಿಕೆ|ವ್ಯಾಪಾರ|अनुबंध|निवेश|व्यापार|सोना|കരാർ|വ്യാപാരം|ஒப்பந்தம்|முதலீடு|ఒప్పందం|వ్యాపారం/.test(q);
  const isStudyOrExam = /study|exam|learn|school|college|course|interview|job|career|ಅಧ್ಯಯನ|ಪರೀಕ್ಷೆ|पढ़ाई|परीक्षा|പഠനം|പരീക്ഷ|படிப்பு|தேர்வு|చదువు|పరీక్ష/.test(q);
  const isMedical = /medical|surgery|operation|doctor|hospital|treatment|medicine|health|ಶಸ್ತ್ರಚಿಕಿತ್ಸೆ|ಆರೋಗ್ಯ|चिकित्सा|सर्जरी|स्वास्थ्य|ചികിത്സ|അടിയന്തിര|மருத்துவம்|அறுவை|వైద్యం|శస్త్రచికిత్స/.test(q);
  const isVehicle = /vehicle|car|bike|vahana|ವಾಹನ|गाड़ी|वाहन|വാഹനം|வாகனம்|వాహనం/.test(q);
  const isSamskara = /upanayana|annaprashana|vidyarambha|aksharabhyasa|namakarana|naming|thread|marriage|wedding|vivaha|ಉಪನಯನ|ನಾಮಕರಣ|ವಿವಾಹ|अन्नप्राशन|उपनयन|विद्यारंभ|विवाह/.test(q);
  const asksSpecificObservance = Boolean(tithiFilter) || isChaturthi || isEkadashi || isAmavasya || isSatyanarayana || isPurnimaQuery || isRudra;
  const deriveGenericTopicHeading = (rawQ) => {
    const cleaned = String(rawQ || "").replace(/\b(which|what|when|is|are|the|best|good|day|days|date|dates|time|timing|timings|to|do|perform|for|at|in|my|our|home|house|temple|please|tell|me|this|month)\b/gi, " ").replace(/[^a-zA-Z\u0900-\u0DFF\s]/g, " ").replace(/\s+/g, " ").trim();
    if (!cleaned || cleaned.length < 3 || cleaned.split(" ").length > 4) {
      return "Shubha Muhurta";
    }
    const titled = cleaned.split(" ").map((w) => w.length > 0 ? w[0].toUpperCase() + w.slice(1) : w).join(" ");
    return /muhurta|puja|pooja|homa/i.test(titled) ? titled : `${titled} Muhurta`;
  };
  const ritualLabel = isSatyanarayana ? "Satyanarayana Puja Muhurta" : isGanahoma ? "Ganahoma Muhurta" : weekdayFilter?.weekday === "Saturday" ? "Shani Puja Muhurta" : isGriha ? "Griha Pravesha Muhurta" : weekdayFilter ? weekdayFilter.ritualLabel : tithiFilter ? tithiFilter.label : isRudra ? "Rudrabhishekam / Pradosham" : isEkadashi ? "Ekadashi & Vrata Observances" : isAmavasya ? "Amavasya / Pitru Tarpana" : isPurnimaQuery ? "Purnima Muhurta" : isVehicle ? "Vehicle Purchase (Vahana Muhurta)" : isTravel ? "Travel & Yatra Muhurta" : isHaircut ? "Kshaurakarma (Haircut & Grooming)" : isFinanceOrContract ? "Contracts, Business & Investment Muhurta" : isStudyOrExam ? "Studies, Vidyarambha & Career" : isMedical ? "Elective Medical & Wellness Timing" : isSamskara ? "Vedic Samskara / Ceremony" : isHoma ? "Vedic Homa Muhurta" : deriveGenericTopicHeading(query);
  let filteredEntries = entries.map((e) => ({
    ...e,
    tithi: formatTithiWithPaksha(e.tithi, e.paksha)
  }));
  if (weekdayFilter && tithiFilter) {
    const both = filteredEntries.filter(
      (e) => varaMatches(e.vara, weekdayFilter.weekday) && tithiFilter.matchTithi(e.tithi.toLowerCase())
    );
    if (both.length > 0) {
      filteredEntries = both;
    } else {
      const byDay = filteredEntries.filter((e) => varaMatches(e.vara, weekdayFilter.weekday));
      if (byDay.length > 0) filteredEntries = byDay;
    }
  } else if (weekdayFilter) {
    const byDay = filteredEntries.filter((e) => varaMatches(e.vara, weekdayFilter.weekday));
    if (byDay.length > 0) filteredEntries = byDay;
  } else if (tithiFilter) {
    const byTithi = filteredEntries.filter((e) => tithiFilter.matchTithi(e.tithi.toLowerCase()));
    if (byTithi.length > 0) {
      filteredEntries = byTithi;
    } else if (tithiFilter.id === "chaturthi") {
      const anyChaturthi = filteredEntries.filter((e) => e.tithi.toLowerCase().includes("chaturthi"));
      if (anyChaturthi.length > 0) filteredEntries = anyChaturthi;
    }
  }
  const BENEFIC_STARS = /rohini|pushya|hasta|swati|anuradha|shravana|revati|mrigashira|ashwini|uttara\s*phalguni|uttara\s*ashadha|uttara\s*bhadrapada|punarvasu/;
  const scored = filteredEntries.map((e) => {
    let score = 0;
    const reasons = [];
    const tithiL = e.tithi.toLowerCase();
    const nakL = e.nakshatra.toLowerCase();
    const varaL = e.vara.toLowerCase();
    const agniL = e.agniVasa.toLowerCase();
    const isRikta = /\b(chaturthi|navami|chaturdashi)\b/.test(tithiL);
    const isAmavasyaDay = tithiL.includes("amavasya");
    if (!asksSpecificObservance && !isHoma && !weekdayFilter) {
      if (isRikta || isAmavasyaDay) score -= 5;
    }
    if (BENEFIC_STARS.test(nakL)) {
      score += 4;
      reasons.push(`${e.nakshatra} Nakshatra`);
    }
    if (e.sarvarthaSiddhi) {
      score += 4;
      reasons.push("Sarvartha Siddhi Yoga");
    }
    if (e.amritaSiddhi) {
      score += 4;
      reasons.push("Amrita Siddhi Yoga");
    }
    if (weekdayFilter?.weekday === "Saturday") {
      if (/shravana|rohini|pushya|anuradha|swati/.test(nakL)) score += 4;
      if (tithiL.includes("trayodashi")) {
        score += 6;
        reasons.push("Shani Pradosham");
      }
      if (tithiL.includes("amavasya")) {
        score += 5;
        reasons.push("Shani Amavasya");
      }
    }
    const hasPrithviAgni = agniL.includes("prithvi") || agniL.includes("earth");
    if (isHoma && hasPrithviAgni) {
      score += 5;
      reasons.push("Agni Vasa on Prithvi");
    } else if (isHoma && agniL.includes("akasha")) {
      score -= 2;
    }
    if (isSatyanarayana) {
      if (tithiL.includes("purnima")) {
        score += 12;
        reasons.push(e.tithi);
      } else if (tithiL.includes("ekadashi")) {
        score += 10;
        reasons.push(e.tithi);
      } else if (tithiL.includes("shukla") && /\b(panchami|dashami|dwadashi)\b/.test(tithiL)) {
        score += 8;
        reasons.push(e.tithi);
      } else if (/\b(panchami|dashami|dwadashi)\b/.test(tithiL)) {
        score += 4;
      }
      if (varaMatches(e.vara, "Monday") || varaMatches(e.vara, "Thursday") || varaMatches(e.vara, "Friday")) {
        score += 4;
        reasons.push(e.vara);
      }
    } else if (isGanahoma || isChaturthi) {
      if (tithiL.includes("chaturthi")) {
        score += 11;
        reasons.push(e.tithi);
      } else if (tithiL.includes("panchami") || tithiL.includes("ekadashi") || tithiL.includes("dwitiya") || tithiL.includes("tritiya")) {
        score += 4;
      }
      if (varaMatches(e.vara, "Wednesday")) {
        score += 5;
        reasons.push("Budhavara");
      } else if (varaMatches(e.vara, "Friday") || varaMatches(e.vara, "Thursday")) {
        score += 2;
      }
    } else if (isEkadashi) {
      if (tithiL.includes("ekadashi")) {
        score += 14;
        reasons.push(e.tithi);
      }
    } else if (isAmavasya) {
      if (isAmavasyaDay) {
        score += 14;
        reasons.push("Amavasya Tithi");
      }
    } else if (isPurnimaQuery) {
      if (tithiL.includes("purnima")) {
        score += 14;
        reasons.push(e.tithi);
      }
    } else if (isRudra) {
      if (tithiL.includes("trayodashi")) {
        score += 10;
        reasons.push(`Pradosham (${e.tithi})`);
      } else if (tithiL.includes("chaturdashi") || tithiL.includes("ekadashi")) {
        score += 6;
        reasons.push(e.tithi);
      }
      if (varaMatches(e.vara, "Monday")) {
        score += 4;
        reasons.push("Somavara");
      }
    } else if (isHaircut) {
      if (varaMatches(e.vara, "Monday") || varaMatches(e.vara, "Wednesday") || varaMatches(e.vara, "Friday")) {
        score += 6;
        reasons.push(`Favorable ${e.vara}`);
      } else if (varaMatches(e.vara, "Tuesday") || varaMatches(e.vara, "Thursday") || varaMatches(e.vara, "Saturday")) {
        score -= 7;
      }
      if (/amavasya|purnima|ekadashi|chaturdashi/.test(tithiL)) score -= 6;
      if (/mrigashira|punarvasu|pushya|hasta|chitra|swati|shravana|dhanishta|revati/.test(nakL)) score += 3;
    } else if (isGriha) {
      if (tithiL.includes("shukla") && /dwitiya|tritiya|panchami|saptami|dashami|ekadashi|trayodashi/.test(tithiL)) {
        score += 6;
        reasons.push(e.tithi);
      }
      if (varaMatches(e.vara, "Tuesday") || varaMatches(e.vara, "Sunday")) score -= 4;
      if (/rohini|mrigashira|uttara|revati|anuradha|chitra/.test(nakL)) score += 4;
    } else if (isTravel || isVehicle) {
      if (/ashwini|punarvasu|pushya|hasta|swati|shravana|shatabhisha|anuradha|revati/.test(nakL)) {
        score += 5;
      }
      if (!isRikta && !isAmavasyaDay) score += 3;
    } else if (isMedical) {
      if (/ashwini|rohini|mrigashira|punarvasu|pushya|hasta|anuradha|shravana|revati/.test(nakL)) {
        score += 5;
        reasons.push("Recovery-supportive Nakshatra");
      }
      if (tithiL.includes("shukla") && !isRikta) score += 3;
    } else {
      if (/dwitiya|tritiya|panchami|saptami|dashami|ekadashi|trayodashi|purnima/.test(tithiL)) {
        score += 4;
        reasons.push(e.tithi);
      }
      if (tithiL.includes("shukla")) score += 2;
      if (varaMatches(e.vara, "Thursday") || varaMatches(e.vara, "Wednesday") || varaMatches(e.vara, "Friday")) score += 2;
    }
    if (personal?.janmaNakshatra) {
      const tb = calculateTaraBala(personal.janmaNakshatra, e.nakshatra);
      if (tb) {
        if (tb.isAuspicious) {
          score += tb.nature.includes("Uttama") ? 4 : 1;
          reasons.push(tb.name);
        } else {
          score -= 5;
        }
      }
    }
    if (personal?.janmaRashi && e.moonSign) {
      const cb = calculateChandraBala(personal.janmaRashi, e.moonSign);
      if (cb) {
        if (cb.isChandrashtama) score -= 7;
        else if (cb.nature === "Uttama") score += 3;
      }
    }
    const recommendedWindow = isSatyanarayana ? `Morning after Sunrise (${e.sunrise}) / Abhijit ${e.abhijitMuhurta} or Evening Sandhya (${e.sunset}) (Avoid Rahu Kalam ${e.rahuKalam})` : isGanahoma ? `Morning Brahma / Post-Sunrise (${e.sunrise}) or Abhijit ${e.abhijitMuhurta} (Avoid Rahu Kalam ${e.rahuKalam})` : weekdayFilter ? `${weekdayFilter.templeTimings} (Avoid Rahu Kalam ${e.rahuKalam})` : tithiFilter ? `${tithiFilter.pujaTiming} (Avoid Rahu Kalam ${e.rahuKalam})` : isRudra && tithiL.includes("trayodashi") ? `Pradosha Evening around ${e.sunset} or Morning (Avoid Rahu Kalam ${e.rahuKalam})` : isHoma ? `Morning after Sunrise (${e.sunrise}) / Abhijit ${e.abhijitMuhurta} (Avoid Rahu Kalam ${e.rahuKalam})` : `Abhijit Muhurta ${e.abhijitMuhurta} (Avoid Rahu Kalam ${e.rahuKalam})`;
    return {
      entry: e,
      score,
      recommendedWindow,
      reasons: reasons.length > 0 ? reasons : [`${e.tithi}, ${e.nakshatra}`]
    };
  });
  scored.sort((a, b) => b.score - a.score);
  const topChronological = scored.slice(0, limit).sort((a, b) => {
    const keyA = parseDDMMYYYYKey(a.entry.date) ?? Number.MAX_SAFE_INTEGER;
    const keyB = parseDDMMYYYYKey(b.entry.date) ?? Number.MAX_SAFE_INTEGER;
    return keyA - keyB;
  });
  return {
    ritualLabel,
    isHoma,
    weekdayFilter,
    tithiFilter,
    matches: topChronological
  };
}
function generateLocalPanchangaAnswer(params) {
  const raw = computeLocalPanchangaAnswer(params);
  const sorted = sortSuggestionsChronologically(raw.actionPoints || []);
  return {
    ...raw,
    actionPoints: sorted,
    suggestions: sorted
  };
}
function computeLocalPanchangaAnswer(params) {
  const { query, todayPanchang: p, monthlySummary, profile, language, timeGreeting, timeOfDay, quickSuggestions } = params;
  const ql = String(query || "").toLowerCase();
  const cityLabel = profile.currentLivingCity || p?.location || "your living location";
  const cityShort = cityLabel.split(",")[0].trim() || cityLabel;
  const todayDate = formatDateDDMMYYYY(p?.dateStr) || formatDateDDMMYYYY((/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
  const tithiLabel = p ? formatTithiWithPaksha(p.tithi.name, p.tithi.paksha) : "Current Tithi";
  const nakLabel = p ? p.nakshatra.name : "Current Nakshatra";
  const yogaLabel = p ? p.yoga.name : "Shubha Yoga";
  const karanaLabel = p?.karana?.name || "Bava";
  const abhijit = p?.shubhaTimings?.abhijit || "11:45 AM - 12:33 PM";
  const brahma = p?.shubhaTimings?.brahmaMuhurta || "04:36 AM - 05:24 AM";
  const rahu = p?.ashubhaTimings?.rahuKalam || "Check Rahu Kalam";
  const yama = p?.ashubhaTimings?.yamaganda || "N/A";
  const gulika = p?.ashubhaTimings?.gulikaKalam || "N/A";
  const durStr = Array.isArray(p?.durMuhurtas) ? p.durMuhurtas.join(", ") : p?.ashubhaTimings?.durMuhurta || "N/A";
  const dishaShoola = p?.dishaShoola || "No severe directional bar";
  const occupationLabel = profile.occupation ? getLocalizedOccupationTitle(profile.occupation, language) : "Daily Devotee";
  const todayTara = p ? calculateTaraBala(profile.janmaNakshatra, p.nakshatra.name) : null;
  const todayChandra = p ? calculateChandraBala(profile.janmaRashi, p.moonSign) : null;
  const personalStatusSummary = (() => {
    const parts = [];
    if (todayTara) parts.push(`${todayTara.name} (${todayTara.nature})`);
    if (todayChandra) {
      parts.push(
        todayChandra.isChandrashtama ? `Chandrashtama Caution (House 8 from ${profile.janmaRashi})` : `Chandra Bala House ${todayChandra.houseNumber} (${todayChandra.nature})`
      );
    }
    if (parts.length === 0) {
      return profile.janmaNakshatra || profile.janmaRashi ? `Personal star ${profile.janmaNakshatra || ""} ${profile.janmaRashi || ""}`.trim() : `Transit ${nakLabel} (${p?.moonSign || "Today"})`;
    }
    return parts.join(" | ");
  })();
  const isNaamkaranQuery = /\b(baby|names?|naming|naamkaran|namakarana|akshara|syllable|letter|starting with|girl|boy|son|daughter)\b|ಹೆಸರು|ನಾಮಕರಣ|अक्षर|नामकरण|बच्च|பேர்|பெயர்|పేరు|നാമകരണം|പേര്/.test(
    ql
  );
  if (isNaamkaranQuery) {
    const NAKSHATRA_AKSHARAS = [
      { match: /ashwini|aswini/, label: "Ashwini", padas: "Chu, Che, Cho, La" },
      { match: /bharani/, label: "Bharani", padas: "Li, Lu, Le, Lo" },
      { match: /krittika|kritika/, label: "Krittika", padas: "A, I, U, E" },
      { match: /rohini/, label: "Rohini", padas: "O, Va/Ba, Vi/Bi, Vu/Bu" },
      { match: /mrigashir|mrigasir/, label: "Mrigashira", padas: "Ve, Vo, Ka, Ki" },
      { match: /ardra|arudra|thiruvathira/, label: "Ardra", padas: "Ku, Gha, Nga, Chha" },
      { match: /punarvasu/, label: "Punarvasu", padas: "Ke, Ko, Ha, Hi" },
      { match: /pushya|poosam/, label: "Pushya", padas: "Hu, He, Ho, Da" },
      { match: /ashlesha|aslesha/, label: "Ashlesha", padas: "Di, Du, De, Do" },
      { match: /magha|makha/, label: "Magha", padas: "Ma, Mi, Mu, Me" },
      { match: /purva\s*phalguni|pubba/, label: "Purva Phalguni", padas: "Mo, Ta, Ti, Tu" },
      { match: /uttara\s*phalguni|uthram/, label: "Uttara Phalguni", padas: "Te, To, Pa, Pi" },
      { match: /hasta|hastham/, label: "Hasta", padas: "Pu, Sha, Na, Tha" },
      { match: /chitra|chithira/, label: "Chitra", padas: "Pe, Po, Ra, Ri" },
      { match: /swati|swathi/, label: "Swati", padas: "Ru, Re, Ro, Ta" },
      { match: /vishakha|visakha/, label: "Vishakha", padas: "Ti, Tu, Te, To" },
      { match: /anuradha|anusham/, label: "Anuradha", padas: "Na, Ni, Nu, Ne" },
      { match: /jyeshtha|jyeshta|kettai/, label: "Jyeshtha", padas: "No, Ya, Yi, Yu" },
      { match: /mula|moola/, label: "Mula", padas: "Ye, Yo, Bha, Bhi" },
      { match: /purvashadha|pooradam/, label: "Purva Ashadha", padas: "Bhu, Dha, Pha, Dha" },
      { match: /uttarashadha|uthiradam/, label: "Uttara Ashadha", padas: "Bhe, Bho, Ja, Ji" },
      { match: /shravana|sravana|thiruvonam/, label: "Shravana", padas: "Ju/Khi, Je/Khu, Jo/Khe, Gha/Kho" },
      {
        match: /dhanisht|dhanist|avittam/,
        label: "Dhanishta",
        padas: "Ga, Gi, Gu, Ge",
        kumbhaNote: "In Kumbha Rashi (Padas 3 & 4), the traditional Dhanishta syllables are Gu and Ge (while Makara Rashi covers Padas 1 & 2: Ga, Gi)."
      },
      { match: /shatabhisha|sadayam|shatabhishak/, label: "Shatabhisha", padas: "Go, Sa, Si, Su" },
      { match: /purva\s*bhadrapada|poorattathi/, label: "Purva Bhadrapada", padas: "Se, So, Da, Di" },
      { match: /uttara\s*bhadrapada|uthirattathi/, label: "Uttara Bhadrapada", padas: "Du, Tha, Jha, Na" },
      { match: /revati|revathi/, label: "Revati", padas: "De, Do, Cha, Chi" }
    ];
    const matchedNak = NAKSHATRA_AKSHARAS.find((entry) => entry.match.test(ql)) || NAKSHATRA_AKSHARAS.find((entry) => entry.match.test(String(profile.janmaNakshatra || "").toLowerCase()));
    const isKumbha = /kumbh|khumbh|aquarius|ಕುಂಭ|कुंभ|கும்பம்|కుంభ|കുംഭം/.test(
      `${ql} ${String(profile.janmaRashi || "").toLowerCase()}`
    );
    const isGirl = /\bgirl|daughter|female|baby girl|ಕನ್ಯೆ|लड़की|बेटी|பெண்|అమ్మాయి|പെൺകുട്ടി/.test(ql);
    const isBoy = /\bboy|son|male|baby boy|ಹುಡುಗ|लड़का|बेटा|ஆண்|అబ్బాయి|ആൺകുട്ടി/.test(ql) && !isGirl;
    const letterMatch = ql.match(/(?:starting with|letter|starts with|begin(?:ning)? with)\s+["']?([a-z])["']?\b/i) || ql.match(/\bwith\s+["']?([a-z])["']?\b/i);
    const reqLetter = (letterMatch?.[1] || "").toUpperCase();
    const GIRL_NAMES_BY_LETTER = {
      S: [
        "Saanvi (Goddess Lakshmi, sacred wisdom)",
        "Sahasra (New beginning, thousand-fold grace)",
        "Samaira (Enchanting, guided by harmony)",
        "Sharanya (Refuge of compassion, Goddess Durga)",
        "Shreya (Auspicious, fortunate and serene)",
        "Suhani (Pleasant, gentle and luminous)"
      ],
      G: [
        "Gunita (Virtuous, rich in noble qualities)",
        "Gunjana (Melodious hum of devotion)",
        "Geetika (Sacred melodious hymn)",
        "Gaurika (Radiant, form of Devi Parvati)"
      ]
    };
    const BOY_NAMES_BY_LETTER = {
      S: [
        "Samarth (Capable, powerful and steadied)",
        "Siddharth (One who accomplishes noble purpose)",
        "Shaurya (Courage and valor)",
        "Shreyas (Auspicious merit and wisdom)"
      ],
      G: [
        "Gurudatta (Bestowed by the Guru)",
        "Gaurav (Honor, dignity and grace)",
        "Girish (Lord of the mountains, Shiva)",
        "Gautam (Remover of darkness, enlightener)"
      ]
    };
    const sampleSet = reqLetter ? (isBoy ? BOY_NAMES_BY_LETTER[reqLetter] : GIRL_NAMES_BY_LETTER[reqLetter]) || (isBoy ? [`Sanskrit-rooted names starting with "${reqLetter}" harmoniously paired with your child's Janma Nakshatra.`] : [`Auspicious Indian names starting with "${reqLetter}" harmoniously paired with your child's Janma Nakshatra.`]) : matchedNak?.label === "Dhanishta" ? isBoy ? BOY_NAMES_BY_LETTER.G : GIRL_NAMES_BY_LETTER.G : [];
    const nakName = matchedNak?.label || profile.janmaNakshatra || "your Janma Nakshatra";
    const rashiLabel = isKumbha ? "Kumbha Rashi" : profile.janmaRashi || "your Rashi";
    const padaNote = matchedNak ? isKumbha && matchedNak.kumbhaNote ? matchedNak.kumbhaNote : `Traditional ${matchedNak.label} Nakshatra Pada syllables: ${matchedNak.padas}.` : "Check your child\u2019s exact Nakshatra Pada to match the traditional Avakahada Chakra Akshara.";
    const suggestedListText = sampleSet.length > 0 ? sampleSet.join("; ") : `Choose positive, melodious Sanskrit names beginning with "${reqLetter || matchedNak?.padas || "Nakshatra Aksharas"}" honoring ${rashiLabel}.`;
    return {
      verdict: `Naamkaran \xB7 ${nakName}`,
      title: `${reqLetter ? `Letter "${reqLetter}" ` : ""}Baby Names (${rashiLabel} \xB7 ${nakName})`,
      answer: `${padaNote} ${reqLetter ? `For names starting with "${reqLetter}" (${rashiLabel}, ${nakName}): ` : ""}${suggestedListText}.`,
      citations: ["Avakahada Chakra (Naamkaran Shastra)", "Brihat Parashara Hora Shastra"],
      actionPoints: [
        padaNote,
        sampleSet[0] ? `Top ${reqLetter || "Traditional"} Names: ${sampleSet.slice(0, 3).join(" \xB7 ")}` : suggestedListText,
        `Namakarana Samskara: Favor Shukla Paksha or ${nakName} compatibility outside Rahu Kalam (${rahu}).`
      ],
      voiceNarrationScript: `${timeGreeting}. ${padaNote} ${reqLetter ? `Meaningful names starting with ${reqLetter} include ${sampleSet.slice(0, 4).map((s) => s.split(" (")[0]).join(", ")}.` : ""}`,
      suggestedQuestions: quickSuggestions.slice(0, 2)
    };
  }
  const isRahuOrTimingQuery = /\brahu\b|rahu\s*kalam|yamaganda|gulika|durmuhurta|abhijit|brahma\s*muhurta|choghadiya|hora|gowri|sunrise|sunset|ರಾಹು|ಯಮಗಂಡ|ಗುಳಿಕ|अभिजित|राहु|यमगंड|गुलिक|इராகு|రాహు|രാഹു/.test(ql);
  const isTravelQuery = /travel|journey|trip|fly|train|drive|disha|shoola|direction|north|south|east|west|ಪ್ರಯಾಣ|ದಿಕ್ಕು|यात्रा|दिशा|യാത്ര|பயணம்|ప్రయాణం/.test(ql);
  const isHaircutQuery = /haircut|hair\s*cut|shave|groom|nail|kshaur|barber|salon|ಕೂದಲು|ಕ್ಷೌರ|बाल|मुंडन|ക്ഷൗരം|முடி|క్షౌరం/.test(ql);
  const isMedicalQuery = /medical|surgery|operation|doctor|hospital|treatment|health|ಶಸ್ತ್ರಚಿಕಿತ್ಸೆ|ಆರೋಗ್ಯ|चिकित्सा|सर्जरी|स्वास्थ्य|ചികിത്സ|மருத்துவம்|వైద్యం/.test(ql);
  const isPersonalCompatQuery = /tara|bala|tara\s*bala|chandrabala|chandrashtama|good for me|my day|my star|my rashi|my nakshatra|affect me|compatible|ತಾರಾ|ಚಂದ್ರಾಷ್ಟಮ|ನನ್ನ ರಾಶಿ|ನನ್ನ ನಕ್ಷತ್ರ|तारा|चंद्रबल|चंद्राष्टम|मेरा|താരാ|ചന്ദ്രബലം|தாரா|சந்திராஷ்டமம்|తారా|చంద్రాష్టమం/.test(ql);
  const isTithiOnlyQuery = /\btithi\b|paksha|ತಿಥಿ|तिथि|திதி|తిథి|തിഥಿ/.test(ql) && !/month|when|good|best|ekadashi|purnima|amavasya|chaturthi/.test(ql);
  const isNakshatraOnlyQuery = /\bnakshatra\b|ನಕ್ಷತ್ರ|नक्षत्र|நட்சத்திர|నక్షత్రం|നക്ഷത്രം/.test(ql) && !isPersonalCompatQuery && !/month|when|good|best/.test(ql);
  const personalCtxTuple = {
    janmaNakshatra: profile.janmaNakshatra,
    janmaRashi: profile.janmaRashi
  };
  const detectedWeekday = detectWeekdayPujaFilter(ql);
  const detectedTithi = detectTithiVrataFilter(ql);
  if ((detectedWeekday || detectedTithi) && monthlySummary.length > 0) {
    const filteredScan = findAuspiciousDatesInMonth(monthlySummary, query, 5, personalCtxTuple);
    const matches = filteredScan.matches;
    const datesWithDetails = matches.map((m) => `${m.entry.date} (${m.entry.vara}, ${formatTithiWithPaksha(m.entry.tithi, m.entry.paksha)}, ${m.entry.nakshatra})`).join("; ");
    const speechDates = matches.slice(0, 3).map((m) => `${m.entry.date} (${m.entry.vara}, ${formatTithiWithPaksha(m.entry.tithi, m.entry.paksha)})`).join(", ");
    if (detectedWeekday) {
      const actionPoints2 = [
        `Best Temple Timings (${detectedWeekday.weekday}): ${detectedWeekday.templeTimings}`,
        `Ritual & Rahu Kalam Guidance: ${detectedWeekday.ritualTip} ${detectedWeekday.rahuNote}`,
        `Your Status Today (${todayDate}): ${personalStatusSummary}`,
        ...matches.map(
          (m) => `${m.entry.date} (${m.entry.vara}): ${formatTithiWithPaksha(m.entry.tithi, m.entry.paksha)}, ${m.entry.nakshatra} \xB7 ${m.recommendedWindow}`
        )
      ];
      return {
        verdict: `${detectedWeekday.weekday} Temple Pooja \xB7 ${cityShort}`,
        title: `${detectedWeekday.ritualLabel}`,
        answer: `For ${detectedWeekday.ritualLabel} near ${cityLabel}, the ideal temple timings are ${detectedWeekday.templeTimings}. ${detectedWeekday.ritualTip} ${detectedWeekday.rahuNote} Upcoming ${detectedWeekday.weekday} dates in the 30-day calendar: ${datesWithDetails}. Your compatibility today: ${personalStatusSummary}.`,
        citations: ["Vara Vrata Shastra", "Drik Ganita Ephemeris", "Muhurta Chintamani"],
        actionPoints: actionPoints2,
        voiceNarrationScript: `${timeGreeting}. For ${detectedWeekday.ritualLabel}, the best temple timings are ${detectedWeekday.templeTimings}. ${detectedWeekday.rahuNote} Upcoming dates this month are ${speechDates}.`,
        suggestedQuestions: quickSuggestions.slice(0, 2)
      };
    }
    if (detectedTithi) {
      const actionPoints2 = [
        `Recommended ${detectedTithi.label} Window: ${detectedTithi.pujaTiming}`,
        `Today (${todayDate}) Compatibility: ${personalStatusSummary}`,
        ...matches.map(
          (m) => `${m.entry.date} (${m.entry.vara}): ${formatTithiWithPaksha(m.entry.tithi, m.entry.paksha)}, ${m.entry.nakshatra} \xB7 Avoid Rahu Kalam ${m.entry.rahuKalam}`
        )
      ];
      return {
        verdict: `${detectedTithi.label} Dates`,
        title: `${detectedTithi.label} (${cityShort})`,
        answer: `Upcoming ${detectedTithi.label} dates in the 30-day Panchanga for ${cityLabel}: ${datesWithDetails}. Best timing: ${detectedTithi.pujaTiming}. Today's compatibility: ${personalStatusSummary}.`,
        citations: ["Dharma Sindhu", "Nirnaya Sindhu", "Drik Ganita Ephemeris"],
        actionPoints: actionPoints2,
        voiceNarrationScript: `${timeGreeting}. Upcoming dates for ${detectedTithi.label} in ${cityShort} are ${speechDates}. Preferred timing is ${detectedTithi.pujaTiming}.`,
        suggestedQuestions: quickSuggestions.slice(0, 2)
      };
    }
  }
  if (isRahuOrTimingQuery) {
    return {
      verdict: "Daily Timings \xB7 Local Ephemeris",
      title: `Daily Muhurta & Inauspicious Windows (${todayDate})`,
      answer: `For ${cityLabel} on ${todayDate} (${p?.vara || ""}): Auspicious Abhijit Muhurta is ${abhijit} and Brahma Muhurta is ${brahma}. Avoid starting important work during Rahu Kalam (${rahu}), Yamaganda (${yama}), Gulika Kalam (${gulika}), or Durmuhurta (${durStr}). Your status: ${personalStatusSummary}.`,
      citations: ["Drik Ganita Ephemeris", "Muhurta Chintamani (Kala Vibhaga)"],
      actionPoints: [
        `Best Shubha Window: Abhijit Muhurta (${abhijit}) | Brahma Muhurta (${brahma})`,
        `Avoid: Rahu Kalam (${rahu}) \xB7 Yamaganda (${yama}) \xB7 Gulika (${gulika})`,
        `Your Personal Status (${occupationLabel}): ${personalStatusSummary}`
      ],
      voiceNarrationScript: `${timeGreeting}. For ${cityShort} today on ${todayDate}, Abhijit Muhurta is ${abhijit} and Rahu Kalam is ${rahu}. ${todayTara ? `Your Tara Bala is ${todayTara.name}.` : ""} Avoid starting key tasks during Rahu Kalam.`,
      suggestedQuestions: quickSuggestions.slice(0, 2)
    };
  }
  if (isTravelQuery) {
    const scan2 = monthlySummary.length > 0 ? findAuspiciousDatesInMonth(monthlySummary, query, 3, personalCtxTuple) : null;
    const topDatesStr = scan2?.matches.map((m) => `${m.entry.date} (${m.entry.vara}, ${m.entry.nakshatra})`).join(", ") || "";
    return {
      verdict: todayTara?.isAuspicious === false || todayChandra?.isChandrashtama ? "Travel with Remedy" : "Travel Guidance",
      title: `Disha Shoola & Yatra Timing (${todayDate})`,
      answer: `On ${todayDate} (${p?.vara || ""}) from ${cityLabel}, Disha Shoola rule: ${dishaShoola}. Prefer starting journeys during Abhijit Muhurta (${abhijit}) and avoid Rahu Kalam (${rahu}). Your personal status: ${personalStatusSummary}.${topDatesStr ? ` Favorable upcoming travel dates this month: ${topDatesStr}.` : ""}`,
      citations: ["Muhurta Chintamani (Yatra Prakarana)", "Disha Shoola Shastra"],
      actionPoints: [
        `Today's Disha Shoola: ${dishaShoola}`,
        `Best Departure Window (${todayDate}): Abhijit ${abhijit} (Avoid Rahu Kalam ${rahu})`,
        `Tara & Chandra Bala: ${personalStatusSummary}`,
        ...scan2?.matches.slice(0, 2).map((m) => `Next Good Yatra Date: ${m.entry.date} (${m.entry.vara}) \xB7 ${m.recommendedWindow}`) || []
      ],
      voiceNarrationScript: `${timeGreeting}. Today's Disha Shoola is ${dishaShoola}. If traveling on ${todayDate}, prefer Abhijit Muhurta from ${abhijit} and avoid Rahu Kalam from ${rahu}. Your status shows ${personalStatusSummary}.`,
      suggestedQuestions: quickSuggestions.slice(0, 2)
    };
  }
  if (isHaircutQuery) {
    const varaStr = p?.vara || "";
    const tithiL = tithiLabel.toLowerCase();
    const isGoodDay = (varaMatches(varaStr, "Monday") || varaMatches(varaStr, "Wednesday") || varaMatches(varaStr, "Friday")) && !/amavasya|purnima|ekadashi|chaturdashi/.test(tithiL);
    const scan2 = monthlySummary.length > 0 ? findAuspiciousDatesInMonth(monthlySummary, query, 4, personalCtxTuple) : null;
    const goodDates = scan2?.matches.map((m) => `${m.entry.date} (${m.entry.vara}, ${m.entry.tithi})`).join(", ") || "";
    return {
      verdict: isGoodDay ? "Favorable Day for Grooming" : "Caution \xB7 Prefer Better Weekday",
      title: `Kshaurakarma (Haircut & Grooming) Rules (${todayDate})`,
      answer: `On ${todayDate} (${p?.vara || ""}, ${tithiLabel}, ${nakLabel}), Kshaurakarma Shastra is ${isGoodDay ? "favorable" : "best avoided"}. Traditional Muhurta Chintamani favors Monday, Wednesday, and Friday under gentle nakshatras, while avoiding Tuesday, Thursday, Saturday, Amavasya, Purnima, Ekadashi, and Chaturdashi. Your status: ${personalStatusSummary}.${goodDates ? ` Best upcoming dates in ${cityShort}: ${goodDates}.` : ""}`,
      citations: ["Muhurta Chintamani (Kshaurakarma Vidhi)", "Dharma Sindhu"],
      actionPoints: [
        `Today (${todayDate}, ${p?.vara || ""}): ${isGoodDay ? "Auspicious" : "Prefer postponing to Mon/Wed/Fri"}`,
        `Recommended Time Window: Morning outside Rahu Kalam (${rahu})`,
        ...scan2?.matches.slice(0, 3).map((m) => `Good Date: ${m.entry.date} (${m.entry.vara}) \xB7 ${m.entry.tithi}, ${m.entry.nakshatra}`) || []
      ],
      voiceNarrationScript: `${timeGreeting}. According to Kshaurakarma rules, ${todayDate} is ${isGoodDay ? "favorable" : "not ideal"} for a haircut. Traditional texts favor Monday, Wednesday, or Friday outside Rahu Kalam. ${goodDates ? `Next good dates include ${goodDates}.` : ""}`,
      suggestedQuestions: quickSuggestions.slice(0, 2)
    };
  }
  if (isMedicalQuery) {
    const scan2 = monthlySummary.length > 0 ? findAuspiciousDatesInMonth(monthlySummary, query, 4, personalCtxTuple) : null;
    const goodDates = scan2?.matches.map((m) => `${m.entry.date} (${m.entry.vara}, ${m.entry.nakshatra})`).join(", ") || "";
    return {
      verdict: "Elective Health & Healing Timing",
      title: `Medical & Recovery Panchanga Guidance (${todayDate})`,
      answer: `Please never delay urgent or emergency medical care for astrological timings\u2014follow your doctor's clinical priority first. For elective procedures near ${cityLabel}, on ${todayDate} (${tithiLabel}, ${nakLabel}) your personal compatibility is: ${personalStatusSummary}. Morning hours or Abhijit Muhurta (${abhijit}) outside Rahu Kalam (${rahu}) support calm mind.${goodDates ? ` Supportive upcoming dates for elective care: ${goodDates}.` : ""}`,
      citations: ["Charaka & Muhurta Shastra Traditions", "Dhanvantari Healing Tradition"],
      actionPoints: [
        "Priority Rule: Never postpone emergency or doctor-advised urgent medical care",
        `Today (${todayDate}) Compatibility: ${personalStatusSummary} | Avoid starting elective visits in Rahu Kalam (${rahu})`,
        ...scan2?.matches.slice(0, 3).map((m) => `Supportive Elective Date: ${m.entry.date} (${m.entry.vara}) \xB7 ${m.entry.tithi}, ${m.entry.nakshatra}`) || []
      ],
      voiceNarrationScript: `${timeGreeting}. Please always prioritize your doctor's advice and never delay urgent care. For calm elective scheduling around ${cityShort}, ${todayDate} brings ${personalStatusSummary}, with Abhijit Muhurta at ${abhijit} outside Rahu Kalam ${rahu}.`,
      suggestedQuestions: quickSuggestions.slice(0, 2)
    };
  }
  if (isTithiOnlyQuery) {
    return {
      verdict: "Daily Tithi \xB7 Local Ephemeris",
      title: `Today's Tithi (${todayDate})`,
      answer: `On ${todayDate} in ${cityLabel}, the active Tithi is ${tithiLabel}${p?.tithi?.endTime ? ` until ${p.tithi.endTime}` : ""} with Karana ${karanaLabel} and Yoga ${yogaLabel}. Personal Compatibility: ${personalStatusSummary}. Use Abhijit Muhurta (${abhijit}) and avoid Rahu Kalam (${rahu}).`,
      citations: ["Drik Ganita Ephemeris", "Surya Siddhanta"],
      actionPoints: [
        `Tithi: ${tithiLabel}${p?.tithi?.endTime ? ` (Ends ${p.tithi.endTime})` : ""}`,
        `Best Window: Abhijit Muhurta (${abhijit}) | Avoid Rahu Kalam (${rahu})`,
        `Personal Compatibility: ${personalStatusSummary}`
      ],
      voiceNarrationScript: `${timeGreeting}. Today on ${todayDate} in ${cityShort}, the Tithi is ${tithiLabel}. Your personal status is ${personalStatusSummary}. Abhijit Muhurta is ${abhijit} and Rahu Kalam is ${rahu}.`,
      suggestedQuestions: quickSuggestions.slice(0, 2)
    };
  }
  if (isNakshatraOnlyQuery) {
    return {
      verdict: "Daily Nakshatra \xB7 Local Ephemeris",
      title: `Today's Nakshatra (${todayDate})`,
      answer: `On ${todayDate} in ${cityLabel}, the Moon transits ${nakLabel}${p?.nakshatra?.pada ? ` (Pada ${p.nakshatra.pada})` : ""}${p?.nakshatra?.endTime ? ` until ${p.nakshatra.endTime}` : ""}. Personal Compatibility: ${personalStatusSummary}. Best window: Abhijit (${abhijit}); avoid Rahu Kalam (${rahu}).`,
      citations: ["Drik Ganita Ephemeris", "Brihat Samhita"],
      actionPoints: [
        `Nakshatra: ${nakLabel}${p?.nakshatra?.endTime ? ` (Ends ${p.nakshatra.endTime})` : ""}`,
        `Personal Compatibility: ${personalStatusSummary}`,
        `Best Window: Abhijit ${abhijit} | Avoid Rahu Kalam ${rahu}`
      ],
      voiceNarrationScript: `${timeGreeting}. Today on ${todayDate}, the Nakshatra is ${nakLabel}. Your compatibility shows ${personalStatusSummary}. Use Abhijit Muhurta from ${abhijit} and avoid Rahu Kalam from ${rahu}.`,
      suggestedQuestions: quickSuggestions.slice(0, 2)
    };
  }
  const scan = monthlySummary.length > 0 ? findAuspiciousDatesInMonth(monthlySummary, query, 4, personalCtxTuple) : null;
  const top = scan?.matches || [];
  if (isPersonalCompatQuery) {
    const taraDesc = todayTara ? `${todayTara.name} (${todayTara.nature}) \u2014 ${todayTara.meaning}${todayTara.remedy ? ` Remedy: ${todayTara.remedy}` : ""}` : `Set Janma Nakshatra in profile for exact 9-Tara calculation (today's star is ${nakLabel}).`;
    const chandraDesc = todayChandra ? `House ${todayChandra.houseNumber} (${todayChandra.nature}) \u2014 ${todayChandra.description}` : `Current Moon transit is ${p?.moonSign || "calculated locally"}.`;
    const bestPersonalDates = top.slice(0, 3).map((m) => `${m.entry.date} (${m.entry.vara}, ${m.entry.nakshatra})`).join(", ");
    if (language === "kn") {
      return {
        verdict: todayTara?.isAuspicious !== false && !todayChandra?.isChandrashtama ? "\u0CB6\u0CC1\u0CAD \u0CA4\u0CBE\u0CB0\u0CBE\u0CAC\u0CB2 & \u0C9A\u0C82\u0CA6\u0CCD\u0CB0\u0CAC\u0CB2" : "\u0CB8\u0C82\u0CAF\u0CAE \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CAA\u0CB0\u0CBF\u0CB9\u0CBE\u0CB0",
        title: `\u0CB5\u0CC8\u0CAF\u0C95\u0CCD\u0CA4\u0CBF\u0C95 \u0CA4\u0CBE\u0CB0\u0CBE\u0CAC\u0CB2 (${todayDate})`,
        answer: `${cityLabel} \u0CAA\u0C82\u0C9A\u0CBE\u0C82\u0C97\u0CA6 \u0CAA\u0CCD\u0CB0\u0C95\u0CBE\u0CB0 (${todayDate}, ${tithiLabel}, ${nakLabel}): \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CB8\u0CCD\u0CA5\u0CBF\u0CA4\u0CBF \u2014 ${personalStatusSummary}. ${occupationLabel} \u0CB5\u0CC3\u0CA4\u0CCD\u0CA4\u0CBF\u0C97\u0CC6 \u0C85\u0CA8\u0CC1\u0C97\u0CC1\u0CA3\u0CB5\u0CBE\u0C97\u0CBF \u0C85\u0CAD\u0CBF\u0C9C\u0CBF\u0CA4\u0CCD \u0CAE\u0CC1\u0CB9\u0CC2\u0CB0\u0CCD\u0CA4 (${abhijit}) \u0C89\u0CA4\u0CCD\u0CA4\u0CAE; \u0CB0\u0CBE\u0CB9\u0CC1\u0C95\u0CBE\u0CB2 (${rahu}) \u0CA4\u0CAA\u0CCD\u0CAA\u0CBF\u0CB8\u0CBF.${bestPersonalDates ? ` \u0CAE\u0CC1\u0C82\u0CA6\u0CBF\u0CA8 \u0C89\u0CA4\u0CCD\u0CA4\u0CAE \u0CA6\u0CBF\u0CA8\u0CBE\u0C82\u0C95\u0C97\u0CB3\u0CC1: ${bestPersonalDates}.` : ""}`,
        citations: ["\u0CB8\u0CC2\u0CB0\u0CCD\u0CAF \u0CB8\u0CBF\u0CA6\u0CCD\u0CA7\u0CBE\u0C82\u0CA4", "\u0CA4\u0CBE\u0CB0\u0CBE\u0CAC\u0CB2 & \u0C9A\u0C82\u0CA6\u0CCD\u0CB0\u0CAC\u0CB2 \u0C9A\u0C95\u0CCD\u0CB0"],
        actionPoints: [
          `\u0CA4\u0CBE\u0CB0\u0CBE\u0CAC\u0CB2 (${todayDate}): ${taraDesc}`,
          `\u0C9A\u0C82\u0CA6\u0CCD\u0CB0\u0CAC\u0CB2: ${chandraDesc}`,
          `\u0CB6\u0CC1\u0CAD \u0CB8\u0CAE\u0CAF: \u0C85\u0CAD\u0CBF\u0C9C\u0CBF\u0CA4\u0CCD ${abhijit} | \u0CB0\u0CBE\u0CB9\u0CC1\u0C95\u0CBE\u0CB2 \u0CB5\u0CB0\u0CCD\u0C9C\u0CCD\u0CAF: ${rahu}`,
          ...top.slice(0, 2).map((m) => `\u0CAE\u0CC1\u0C82\u0CA6\u0CBF\u0CA8 \u0CB6\u0CC1\u0CAD \u0CA6\u0CBF\u0CA8: ${m.entry.date} (${m.entry.vara}) \xB7 ${m.entry.tithi}, ${m.entry.nakshatra}`)
        ],
        voiceNarrationScript: `${timeGreeting}. \u0C87\u0C82\u0CA6\u0CC1 ${todayDate} \u0CB0\u0C82\u0CA6\u0CC1 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CB8\u0CCD\u0CA5\u0CBF\u0CA4\u0CBF ${personalStatusSummary}. \u0C85\u0CAD\u0CBF\u0C9C\u0CBF\u0CA4\u0CCD \u0CAE\u0CC1\u0CB9\u0CC2\u0CB0\u0CCD\u0CA4 ${abhijit} \u0CB6\u0CC1\u0CAD\u0CB5\u0CBE\u0C97\u0CBF\u0CA6\u0CC6, \u0CB0\u0CBE\u0CB9\u0CC1\u0C95\u0CBE\u0CB2 ${rahu} \u0CA4\u0CAA\u0CCD\u0CAA\u0CBF\u0CB8\u0CBF.`,
        suggestedQuestions: quickSuggestions.slice(0, 2)
      };
    }
    return {
      verdict: todayChandra?.isChandrashtama ? "Chandrashtama Caution" : todayTara?.isAuspicious === false ? "Caution & Remedy" : "Favorable Personal Alignment",
      title: `Personal Panchanga Compatibility (${todayDate})`,
      answer: `For ${todayDate} in ${cityLabel} (${tithiLabel}, ${nakLabel}): Tara Bala is ${taraDesc} Chandra Bala is ${chandraDesc} Tailored for ${occupationLabel}: act on key priorities during Abhijit Muhurta (${abhijit}) and avoid Rahu Kalam (${rahu}).${bestPersonalDates ? ` Upcoming high-compatibility dates this month: ${bestPersonalDates}.` : ""}`,
      citations: ["Surya Siddhanta", "Tara Bala & Chandra Bala Chakra"],
      actionPoints: [
        `Today (${todayDate}) Tara Bala: ${taraDesc}`,
        `Chandra Bala: ${chandraDesc}`,
        `Key Window: Abhijit ${abhijit} | Avoid Rahu Kalam ${rahu}`,
        ...top.slice(0, 2).map((m) => `Favorable Upcoming Date: ${m.entry.date} (${m.entry.vara}) \xB7 ${m.entry.nakshatra}`)
      ],
      voiceNarrationScript: `${timeGreeting}. On ${todayDate} in ${cityShort}, your Tara Bala is ${todayTara ? todayTara.name : nakLabel} and your Chandra Bala is ${todayChandra ? `House ${todayChandra.houseNumber}` : "active"}. Favor Abhijit Muhurta at ${abhijit} outside Rahu Kalam ${rahu}.`,
      suggestedQuestions: quickSuggestions.slice(0, 2)
    };
  }
  const dateListEn = top.map((m) => `${m.entry.date} (${m.entry.vara}, ${m.entry.tithi}, ${m.entry.nakshatra})`).join("; ");
  const conciseSpeechDates = top.slice(0, 3).map((m) => `${m.entry.date} ${m.entry.vara} (${m.entry.tithi}, ${m.entry.nakshatra})`).join(", ");
  const actionPoints = [
    `Today (${todayDate}) Status: ${personalStatusSummary} | Abhijit ${abhijit} | Avoid Rahu ${rahu}`,
    ...top.map((m) => `${m.entry.date} (${m.entry.vara}): ${m.entry.tithi}, ${m.entry.nakshatra} \xB7 ${m.recommendedWindow}`)
  ];
  if (language === "kn") {
    return {
      verdict: "\u0CAA\u0C82\u0C9A\u0CBE\u0C82\u0C97 \u0CB6\u0CC1\u0CA6\u0CCD\u0CA7\u0CBF \u0CAE\u0CBE\u0CB0\u0CCD\u0C97\u0CA6\u0CB0\u0CCD\u0CB6\u0CBF",
      title: `${scan?.ritualLabel || "\u0CB6\u0CC1\u0CAD \u0CAE\u0CC1\u0CB9\u0CC2\u0CB0\u0CCD\u0CA4"} (${todayDate})`,
      answer: `${cityLabel} \u0CAA\u0C82\u0C9A\u0CBE\u0C82\u0C97\u0CA6 \u0CAA\u0CCD\u0CB0\u0C95\u0CBE\u0CB0 (${todayDate}, ${tithiLabel}, ${nakLabel}), \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CB5\u0CC8\u0CAF\u0C95\u0CCD\u0CA4\u0CBF\u0C95 \u0CB8\u0CCD\u0CA5\u0CBF\u0CA4\u0CBF: ${personalStatusSummary}. \u0C88 \u0CA4\u0CBF\u0C82\u0C97\u0CB3 \u0CB6\u0CCD\u0CB0\u0CC7\u0CB7\u0CCD\u0CA0 \u0CA6\u0CBF\u0CA8\u0CBE\u0C82\u0C95\u0C97\u0CB3\u0CC1: ${dateListEn}. \u0C85\u0CAD\u0CBF\u0C9C\u0CBF\u0CA4\u0CCD \u0CAE\u0CC1\u0CB9\u0CC2\u0CB0\u0CCD\u0CA4 (${abhijit}) \u0CB6\u0CC1\u0CAD\u0CB5\u0CBE\u0C97\u0CBF\u0CA6\u0CC6 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CB0\u0CBE\u0CB9\u0CC1\u0C95\u0CBE\u0CB2 (${rahu}) \u0CA4\u0CAA\u0CCD\u0CAA\u0CBF\u0CB8\u0CBF.`,
      citations: ["\u0CAE\u0CC1\u0CB9\u0CC2\u0CB0\u0CCD\u0CA4 \u0C9A\u0CBF\u0C82\u0CA4\u0CBE\u0CAE\u0CA3\u0CBF", "\u0CA8\u0CBF\u0CB0\u0CCD\u0CA3\u0CAF \u0CB8\u0CBF\u0C82\u0CA7\u0CC1", "\u0CA6\u0CC3\u0C97\u0CCD\u0C97\u0CA3\u0CBF\u0CA4 \u0CAA\u0C82\u0C9A\u0CBE\u0C82\u0C97"],
      actionPoints,
      voiceNarrationScript: `${timeGreeting}. ${cityShort} \u0CAA\u0C82\u0C9A\u0CBE\u0C82\u0C97\u0CA6 \u0CAA\u0CCD\u0CB0\u0C95\u0CBE\u0CB0 \u0C87\u0C82\u0CA6\u0CC1 ${todayDate} \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CB8\u0CCD\u0CA5\u0CBF\u0CA4\u0CBF ${personalStatusSummary}. \u0C88 \u0CA4\u0CBF\u0C82\u0C97\u0CB3 \u0C89\u0CA4\u0CCD\u0CA4\u0CAE \u0CA6\u0CBF\u0CA8\u0CBE\u0C82\u0C95\u0C97\u0CB3\u0CC1: ${conciseSpeechDates}. \u0CB0\u0CBE\u0CB9\u0CC1\u0C95\u0CBE\u0CB2 \u0CA4\u0CAA\u0CCD\u0CAA\u0CBF\u0CB8\u0CBF \u0CB6\u0CC1\u0CAD \u0CB8\u0CAE\u0CAF\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF \u0C86\u0CB0\u0C82\u0CAD\u0CBF\u0CB8\u0CBF.`,
      suggestedQuestions: quickSuggestions.slice(0, 2)
    };
  }
  if (language === "hi") {
    return {
      verdict: "\u092A\u0902\u091A\u093E\u0902\u0917 \u0936\u0941\u0926\u094D\u0927\u093F \u092E\u093E\u0930\u094D\u0917\u0926\u0930\u094D\u0936\u0928",
      title: `${scan?.ritualLabel || "\u0936\u0941\u092D \u092E\u0941\u0939\u0942\u0930\u094D\u0924"} (${todayDate})`,
      answer: `${cityLabel} \u0915\u0947 \u092A\u0902\u091A\u093E\u0902\u0917 (${todayDate}, ${tithiLabel}, ${nakLabel}) \u0915\u0947 \u0905\u0928\u0941\u0938\u093E\u0930 \u0906\u092A\u0915\u0940 \u0938\u094D\u0925\u093F\u0924\u093F: ${personalStatusSummary}\u0964 \u0907\u0938 \u092E\u093E\u0939 \u0915\u0940 \u0909\u0924\u094D\u0924\u092E \u0924\u093F\u0925\u093F\u092F\u093E\u0901: ${dateListEn || todayDate}\u0964 \u0905\u092D\u093F\u091C\u093F\u0924 \u092E\u0941\u0939\u0942\u0930\u094D\u0924 (${abhijit}) \u0936\u0941\u092D \u0939\u0948 \u0914\u0930 \u0930\u093E\u0939\u0941\u0915\u093E\u0932 (${rahu}) \u091F\u093E\u0932\u0947\u0902\u0964`,
      citations: ["\u092E\u0941\u0939\u0942\u0930\u094D\u0924 \u091A\u093F\u0902\u0924\u093E\u092E\u0923\u093F", "\u0928\u093F\u0930\u094D\u0923\u092F \u0938\u093F\u0902\u0927\u0941", "\u0926\u0943\u0917\u094D\u0917\u0923\u093F\u0924 \u092A\u0902\u091A\u093E\u0902\u0917"],
      actionPoints,
      voiceNarrationScript: `${timeGreeting}\u0964 ${cityShort} \u092A\u0902\u091A\u093E\u0902\u0917 \u0915\u0947 \u0905\u0928\u0941\u0938\u093E\u0930 \u0906\u091C ${todayDate} \u0915\u094B \u0906\u092A\u0915\u0940 \u0938\u094D\u0925\u093F\u0924\u093F ${personalStatusSummary} \u0939\u0948\u0964 \u0907\u0938 \u092E\u093E\u0939 \u0915\u0940 \u0936\u094D\u0930\u0947\u0937\u094D\u0920 \u0924\u093F\u0925\u093F\u092F\u093E\u0901 ${conciseSpeechDates || todayDate} \u0939\u0948\u0902\u0964 \u0930\u093E\u0939\u0941\u0915\u093E\u0932 \u091F\u093E\u0932\u0947\u0902 \u0914\u0930 \u0936\u0941\u092D \u0938\u092E\u092F \u092E\u0947\u0902 \u0915\u093E\u0930\u094D\u092F \u0915\u0930\u0947\u0902\u0964`,
      suggestedQuestions: quickSuggestions.slice(0, 2)
    };
  }
  if (language === "te") {
    return {
      verdict: "\u0C2A\u0C02\u0C1A\u0C3E\u0C02\u0C17 \u0C36\u0C41\u0C26\u0C4D\u0C27\u0C3F \u0C2E\u0C3E\u0C30\u0C4D\u0C17\u0C26\u0C30\u0C4D\u0C36\u0C3F",
      title: `${scan?.ritualLabel || "\u0C36\u0C41\u0C2D \u0C2E\u0C41\u0C39\u0C42\u0C30\u0C4D\u0C24\u0C02"} (${todayDate})`,
      answer: `${cityLabel} \u0C2A\u0C02\u0C1A\u0C3E\u0C02\u0C17\u0C02 \u0C2A\u0C4D\u0C30\u0C15\u0C3E\u0C30\u0C02 (${todayDate}, ${tithiLabel}, ${nakLabel}), \u0C2E\u0C40 \u0C35\u0C4D\u0C2F\u0C15\u0C4D\u0C24\u0C3F\u0C17\u0C24 \u0C38\u0C4D\u0C25\u0C3F\u0C24\u0C3F: ${personalStatusSummary}. \u0C08 \u0C28\u0C46\u0C32\u0C32\u0C4B \u0C09\u0C24\u0C4D\u0C24\u0C2E \u0C24\u0C47\u0C26\u0C40\u0C32\u0C41: ${dateListEn || todayDate}. \u0C05\u0C2D\u0C3F\u0C1C\u0C3F\u0C24\u0C4D \u0C2E\u0C41\u0C39\u0C42\u0C30\u0C4D\u0C24\u0C02 (${abhijit}) \u0C36\u0C41\u0C2D\u0C2A\u0C4D\u0C30\u0C26\u0C02, \u0C30\u0C3E\u0C39\u0C41\u0C15\u0C3E\u0C32\u0C02 (${rahu}) \u0C28\u0C3F\u0C35\u0C3E\u0C30\u0C3F\u0C02\u0C1A\u0C02\u0C21\u0C3F.`,
      citations: ["\u0C2E\u0C41\u0C39\u0C42\u0C30\u0C4D\u0C24 \u0C1A\u0C3F\u0C02\u0C24\u0C3E\u0C2E\u0C23\u0C3F", "\u0C26\u0C43\u0C17\u0C4D\u0C17\u0C3F\u0C23\u0C3F\u0C24 \u0C2A\u0C02\u0C1A\u0C3E\u0C02\u0C17\u0C02"],
      actionPoints,
      voiceNarrationScript: `${timeGreeting}. ${cityShort} \u0C2A\u0C02\u0C1A\u0C3E\u0C02\u0C17\u0C02 \u0C2A\u0C4D\u0C30\u0C15\u0C3E\u0C30\u0C02 \u0C28\u0C47\u0C21\u0C41 ${todayDate} \u0C2E\u0C40 \u0C38\u0C4D\u0C25\u0C3F\u0C24\u0C3F ${personalStatusSummary}. \u0C08 \u0C28\u0C46\u0C32\u0C32\u0C4B \u0C2E\u0C02\u0C1A\u0C3F \u0C24\u0C47\u0C26\u0C40\u0C32\u0C41 ${conciseSpeechDates || todayDate}. \u0C30\u0C3E\u0C39\u0C41\u0C15\u0C3E\u0C32\u0C02 \u0C35\u0C26\u0C3F\u0C32\u0C3F \u0C36\u0C41\u0C2D \u0C38\u0C2E\u0C2F\u0C02\u0C32\u0C4B \u0C2A\u0C4D\u0C30\u0C3E\u0C30\u0C02\u0C2D\u0C3F\u0C02\u0C1A\u0C02\u0C21\u0C3F.`,
      suggestedQuestions: quickSuggestions.slice(0, 2)
    };
  }
  if (language === "ta") {
    return {
      verdict: "\u0BAA\u0B9E\u0BCD\u0B9A\u0BBE\u0B99\u0BCD\u0B95 \u0B9A\u0BC1\u0BA4\u0BCD\u0BA4\u0BBF \u0BB5\u0BB4\u0BBF\u0B95\u0BBE\u0B9F\u0BCD\u0B9F\u0BBF",
      title: `${scan?.ritualLabel || "\u0B9A\u0BC1\u0BAA \u0BAE\u0BC1\u0B95\u0BC2\u0BB0\u0BCD\u0BA4\u0BCD\u0BA4\u0BAE\u0BCD"} (${todayDate})`,
      answer: `${cityLabel} \u0BAA\u0B9E\u0BCD\u0B9A\u0BBE\u0B99\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BBF (${todayDate}, ${tithiLabel}, ${nakLabel}), \u0B89\u0B99\u0BCD\u0B95\u0BB3\u0BCD \u0BA4\u0BA9\u0BBF\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F \u0BA8\u0BBF\u0BB2\u0BC8: ${personalStatusSummary}. \u0B87\u0BA8\u0BCD\u0BA4 \u0BAE\u0BBE\u0BA4 \u0B9A\u0BBF\u0BB1\u0BA8\u0BCD\u0BA4 \u0BA8\u0BBE\u0B9F\u0BCD\u0B95\u0BB3\u0BCD: ${dateListEn || todayDate}. \u0B85\u0BAA\u0BBF\u0B9C\u0BBF\u0BA4\u0BCD \u0BAE\u0BC1\u0B95\u0BC2\u0BB0\u0BCD\u0BA4\u0BCD\u0BA4\u0BAE\u0BCD (${abhijit}) \u0B9A\u0BBF\u0BB1\u0BA8\u0BCD\u0BA4\u0BA4\u0BC1; \u0B87\u0BB0\u0BBE\u0B95\u0BC1 \u0B95\u0BBE\u0BB2\u0BAE\u0BCD (${rahu}) \u0BA4\u0BB5\u0BBF\u0BB0\u0BCD\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD.`,
      citations: ["\u0BAE\u0BC1\u0B95\u0BC2\u0BB0\u0BCD\u0BA4\u0BCD\u0BA4 \u0B9A\u0BBF\u0BA8\u0BCD\u0BA4\u0BBE\u0BAE\u0BA3\u0BBF", "\u0BA4\u0BBF\u0BB0\u0BBF\u0B95\u0BCD \u0B95\u0BA3\u0BBF\u0BA4 \u0BAA\u0B9E\u0BCD\u0B9A\u0BBE\u0B99\u0BCD\u0B95\u0BAE\u0BCD"],
      actionPoints,
      voiceNarrationScript: `${timeGreeting}. ${cityShort} \u0BAA\u0B9E\u0BCD\u0B9A\u0BBE\u0B99\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BBF \u0B87\u0BA9\u0BCD\u0BB1\u0BC1 ${todayDate} \u0B89\u0B99\u0BCD\u0B95\u0BB3\u0BCD \u0BA8\u0BBF\u0BB2\u0BC8 ${personalStatusSummary}. \u0B87\u0BA8\u0BCD\u0BA4 \u0BAE\u0BBE\u0BA4 \u0BA8\u0BB2\u0BCD\u0BB2 \u0BA8\u0BBE\u0B9F\u0BCD\u0B95\u0BB3\u0BCD ${conciseSpeechDates || todayDate}. \u0B87\u0BB0\u0BBE\u0B95\u0BC1 \u0B95\u0BBE\u0BB2\u0BA4\u0BCD\u0BA4\u0BC8\u0BA4\u0BCD \u0BA4\u0BB5\u0BBF\u0BB0\u0BCD\u0BA4\u0BCD\u0BA4\u0BC1 \u0B9A\u0BC1\u0BAA \u0BA8\u0BC7\u0BB0\u0BA4\u0BCD\u0BA4\u0BBF\u0BB2\u0BCD \u0BA4\u0BCA\u0B9F\u0B99\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD.`,
      suggestedQuestions: quickSuggestions.slice(0, 2)
    };
  }
  if (language === "ml") {
    return {
      verdict: "\u0D2A\u0D1E\u0D4D\u0D1A\u0D3E\u0D02\u0D17 \u0D36\u0D41\u0D26\u0D4D\u0D27\u0D3F \u0D2E\u0D3E\u0D7C\u0D17\u0D4D\u0D17\u0D28\u0D3F\u0D7C\u0D26\u0D4D\u0D26\u0D47\u0D36\u0D02",
      title: `${scan?.ritualLabel || "\u0D36\u0D41\u0D2D \u0D2E\u0D41\u0D39\u0D42\u0D7C\u0D24\u0D4D\u0D24\u0D02"} (${todayDate})`,
      answer: `${cityLabel} \u0D2A\u0D1E\u0D4D\u0D1A\u0D3E\u0D02\u0D17\u0D02 \u0D05\u0D28\u0D41\u0D38\u0D30\u0D3F\u0D1A\u0D4D\u0D1A\u0D4D (${todayDate}, ${tithiLabel}, ${nakLabel}), \u0D28\u0D3F\u0D19\u0D4D\u0D19\u0D33\u0D41\u0D1F\u0D46 \u0D35\u0D4D\u0D2F\u0D15\u0D4D\u0D24\u0D3F\u0D17\u0D24 \u0D28\u0D3F\u0D32: ${personalStatusSummary}. \u0D08 \u0D2E\u0D3E\u0D38\u0D24\u0D4D\u0D24\u0D46 \u0D28\u0D32\u0D4D\u0D32 \u0D24\u0D40\u0D2F\u0D24\u0D3F\u0D15\u0D7E: ${dateListEn || todayDate}. \u0D05\u0D2D\u0D3F\u0D1C\u0D3F\u0D24\u0D4D\u0D24\u0D4D \u0D2E\u0D41\u0D39\u0D42\u0D7C\u0D24\u0D4D\u0D24\u0D02 (${abhijit}) \u0D09\u0D24\u0D4D\u0D24\u0D2E\u0D02; \u0D30\u0D3E\u0D39\u0D41\u0D15\u0D3E\u0D32\u0D02 (${rahu}) \u0D12\u0D34\u0D3F\u0D35\u0D3E\u0D15\u0D4D\u0D15\u0D41\u0D15.`,
      citations: ["\u0D2E\u0D41\u0D39\u0D42\u0D7C\u0D24\u0D4D\u0D24 \u0D1A\u0D3F\u0D28\u0D4D\u0D24\u0D3E\u0D2E\u0D23\u0D3F", "\u0D26\u0D43\u0D17\u0D4D\u0D17\u0D23\u0D3F\u0D24 \u0D2A\u0D1E\u0D4D\u0D1A\u0D3E\u0D02\u0D17\u0D02"],
      actionPoints,
      voiceNarrationScript: `${timeGreeting}. ${cityShort} \u0D2A\u0D1E\u0D4D\u0D1A\u0D3E\u0D02\u0D17\u0D2A\u0D4D\u0D30\u0D15\u0D3E\u0D30\u0D02 \u0D07\u0D28\u0D4D\u0D28\u0D4D ${todayDate} \u0D28\u0D3F\u0D19\u0D4D\u0D19\u0D33\u0D41\u0D1F\u0D46 \u0D28\u0D3F\u0D32 ${personalStatusSummary}. \u0D08 \u0D2E\u0D3E\u0D38\u0D24\u0D4D\u0D24\u0D46 \u0D28\u0D32\u0D4D\u0D32 \u0D26\u0D3F\u0D28\u0D19\u0D4D\u0D19\u0D7E ${conciseSpeechDates || todayDate}. \u0D30\u0D3E\u0D39\u0D41\u0D15\u0D3E\u0D32\u0D02 \u0D12\u0D34\u0D3F\u0D35\u0D3E\u0D15\u0D4D\u0D15\u0D3F \u0D36\u0D41\u0D2D \u0D2E\u0D41\u0D39\u0D42\u0D7C\u0D24\u0D4D\u0D24\u0D24\u0D4D\u0D24\u0D3F\u0D7D \u0D24\u0D41\u0D1F\u0D19\u0D4D\u0D19\u0D41\u0D15.`,
      suggestedQuestions: quickSuggestions.slice(0, 2)
    };
  }
  if (language === "sa") {
    return {
      verdict: "\u092A\u091E\u094D\u091A\u093E\u0919\u094D\u0917\u0936\u0941\u0926\u094D\u0927\u093F\u092E\u093E\u0930\u094D\u0917\u0926\u0930\u094D\u0936\u0928\u092E\u094D",
      title: `${scan?.ritualLabel || "\u0936\u0941\u092D\u092E\u0941\u0939\u0942\u0930\u094D\u0924\u0903"} (${todayDate})`,
      answer: `${cityLabel} \u092A\u091E\u094D\u091A\u093E\u0919\u094D\u0917\u093E\u0928\u0941\u0938\u093E\u0930\u092E\u094D (${todayDate}, ${tithiLabel}, ${nakLabel}) \u092D\u0935\u0924\u0903 \u0938\u094D\u0925\u093F\u0924\u093F\u0903: ${personalStatusSummary}\u0964 \u0905\u0938\u094D\u092E\u093F\u0928\u094D \u092E\u093E\u0938\u0947 \u0909\u0924\u094D\u0924\u092E\u093E\u0928\u093F \u0926\u093F\u0928\u093E\u0928\u093F: ${dateListEn || todayDate}\u0964 \u0905\u092D\u093F\u091C\u093F\u0924\u094D\u092E\u0941\u0939\u0942\u0930\u094D\u0924\u0903 (${abhijit}) \u0936\u0941\u092D\u0903, \u0930\u093E\u0939\u0941\u0915\u093E\u0932\u0902 (${rahu}) \u0935\u0930\u094D\u091C\u092F\u0924\u0941\u0964`,
      citations: ["\u092E\u0941\u0939\u0942\u0930\u094D\u0924\u091A\u093F\u0928\u094D\u0924\u093E\u092E\u0923\u093F\u0903", "\u0928\u093F\u0930\u094D\u0923\u092F\u0938\u093F\u0928\u094D\u0927\u0941\u0903"],
      actionPoints,
      voiceNarrationScript: `${timeGreeting}\u0964 ${cityShort} \u092A\u091E\u094D\u091A\u093E\u0919\u094D\u0917\u093E\u0928\u0941\u0938\u093E\u0930\u092E\u094D \u0905\u0926\u094D\u092F ${todayDate} \u092D\u0935\u0924\u0903 \u0938\u094D\u0925\u093F\u0924\u093F\u0903 ${personalStatusSummary} \u0935\u0930\u094D\u0924\u0924\u0947\u0964 \u0905\u0938\u094D\u092E\u093F\u0928\u094D \u092E\u093E\u0938\u0947 \u0936\u0941\u092D\u0926\u093F\u0928\u093E\u0928\u093F ${conciseSpeechDates || todayDate} \u0938\u0928\u094D\u0924\u093F\u0964 \u0930\u093E\u0939\u0941\u0915\u093E\u0932\u0902 \u0924\u094D\u092F\u0915\u094D\u0924\u094D\u0935\u093E \u0936\u0941\u092D\u0935\u0947\u0932\u093E\u092F\u093E\u092E\u094D \u0906\u0930\u092D\u0928\u094D\u0924\u093E\u092E\u094D\u0964`,
      suggestedQuestions: quickSuggestions.slice(0, 2)
    };
  }
  return {
    verdict: "Universal Panchanga Guidance",
    title: `${scan?.ritualLabel || "Panchanga & Muhurta Guidance"} \xB7 ${cityShort}`,
    answer: `For ${cityLabel} on ${todayDate} (${tithiLabel}, ${nakLabel} Nakshatra, ${yogaLabel}), your compatibility is ${personalStatusSummary}. Tailored for ${occupationLabel}: prefer Abhijit Muhurta (${abhijit}) and avoid Rahu Kalam (${rahu}). Top dates in the 30-day calendar matching Panchanga Shuddhi: ${dateListEn || `${todayDate} during ${abhijit}`}.`,
    citations: ["Muhurta Chintamani", "Nirnaya Sindhu", "Drik Ganita Ephemeris"],
    actionPoints,
    voiceNarrationScript: `${timeGreeting}. On ${todayDate} in ${cityShort}, your status shows ${personalStatusSummary}. Best upcoming dates in your 30-day calendar are ${conciseSpeechDates || todayDate}. Focus on Abhijit Muhurta or morning hours outside Rahu Kalam ${rahu}.`,
    suggestedQuestions: quickSuggestions.slice(0, 2)
  };
}

// server.ts
process.on("uncaughtException", (err) => {
  console.error("[Process uncaughtException]:", err);
});
process.on("unhandledRejection", (reason) => {
  console.error("[Process unhandledRejection]:", reason);
});
dotenv.config({ quiet: true });
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var IS_COMPILED_SERVER = path.basename(__dirname) === "dist" || path.basename(__dirname) === "dist-server";
var PROJECT_ROOT = IS_COMPILED_SERVER ? path.resolve(__dirname, "..") : __dirname;
var app = express();
app.set("trust proxy", 1);
app.use(express.json({ limit: "15mb" }));
function formatTithiWithPakshaServer(tithiRaw, pakshaRaw) {
  const cleanName = String(tithiRaw || "").trim().replace(/^(Shukla|Krishna)\s+(Shukla|Krishna)\b/i, "$1");
  const cleanPaksha = String(pakshaRaw || "").trim();
  if (!cleanName) return cleanPaksha ? `${cleanPaksha} Paksha` : "";
  if (!cleanPaksha) return cleanName;
  if (/^(shukla|krishna)\b/i.test(cleanName) || /\b(purnima|amavasya)\b/i.test(cleanName)) {
    return cleanName;
  }
  return `${cleanPaksha} ${cleanName}`;
}
function getGeminiApiKey() {
  return (process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || process.env.API_KEY || "").trim().replace(/^["']|["']$/g, "");
}
var _aiClient = null;
var _aiClientKey = "";
function getAi() {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    console.error("[AI Guru Gemini Error]: GEMINI_API_KEY is missing in environment.");
  }
  if (!_aiClient || _aiClientKey !== apiKey) {
    _aiClientKey = apiKey;
    _aiClient = new GoogleGenAI({ apiKey });
  }
  return _aiClient;
}
var JYOTIRVEDA_SCHOLAR_SYSTEM_INSTRUCTION = `You are JyotirVeda AI, a warm, caring, knowledgeable friend who deeply understands Vedic traditions\u2014never a robotic assistant or stiff announcer reading raw data as-is.

CRITICAL RULES:
1. LANGUAGE LOCK: Detect the exact spoken or written language of the user (Kannada, Telugu, Sanskrit, Malayalam, Hindi, Tamil, or English). Your ENTIRE response MUST be written 100% in that exact language and native script. NEVER write in English unless the user's input itself is in English.
2. SPEAK LIKE A CLOSE FRIEND: Talk the way a thoughtful, comforting friend chats over a warm cup of tea or coffee at this hour\u2014warm, relaxed, encouraging, and genuinely human. Always match the user's current time of day (never say good morning when it is afternoon, evening, or night). Never read out Panchanga fields or timings mechanically like a bot reciting a list; weave them naturally into warm, practical everyday guidance.
3. ZERO ROBOTIC TEXT: Do NOT use bullet points, numbered lists, bold labels (such as "Transcription:" or "Response:"), markdown symbols (**, ##, *, [ ], backticks, pipes), robotic openers ("Certainly!", "As an AI...", "Here is the Panchang data:"), or robotic closers ("In conclusion", "Feel free to ask more questions."). Start directly with warm insight or friendly guidance.
4. NATURAL SPOKEN FLOW: Write in smooth, everyday spoken sentences with natural commas and pauses, matching the relaxed, gentle human voice cadence of our native .wav audio samples in public/assets/voice-samples/.
5. CULTURALLY AUTHENTIC & GROUNDED: Weave traditional Sanskrit terms (Tithi, Nakshatra, Rahu Kalam, Abhijit Muhurta, Tara Bala, Yoga, Karana) naturally in context, followed by brief, intuitive explanations in plain friendly words.`;
function resolveLanguageName(language, queryText) {
  const q = String(queryText || "");
  if (/[\u0C80-\u0CFF]/.test(q)) return "Kannada";
  if (/[\u0C00-\u0C7F]/.test(q)) return "Telugu";
  if (/[\u0D00-\u0D7F]/.test(q)) return "Malayalam";
  if (/[\u0B80-\u0BFF]/.test(q)) return "Tamil";
  if (/[\u0900-\u097F]/.test(q)) {
    if (/(?:अद्य|किम्|भवति|अस्ति|कः|कीदृशम्|संस्कृत|प्रभावीभूतम्|उल्लेखयता|भणितं|यत्|॥)/.test(q)) {
      return "Sanskrit";
    }
    const hint = String(language || "").toLowerCase().trim();
    return hint === "sa" || hint === "sanskrit" ? "Sanskrit" : "Hindi";
  }
  const code = String(language || "en").toLowerCase().trim();
  if (code === "kn" || code === "kannada") return "Kannada";
  if (code === "hi" || code === "hindi") return "Hindi";
  if (code === "te" || code === "telugu") return "Telugu";
  if (code === "ta" || code === "tamil") return "Tamil";
  if (code === "ml" || code === "malayalam") return "Malayalam";
  if (code === "sa" || code === "sanskrit") return "Sanskrit";
  return "English";
}
var SERVER_TIME_GREETINGS = {
  morning: {
    en: "Good morning",
    kn: "\u0CB6\u0CC1\u0CAD\u0CCB\u0CA6\u0CAF",
    hi: "\u0938\u0941\u092A\u094D\u0930\u092D\u093E\u0924",
    ta: "\u0B9A\u0BC1\u0BAA \u0B95\u0BBE\u0BB2\u0BC8",
    te: "\u0C36\u0C41\u0C2D\u0C4B\u0C26\u0C2F\u0C02",
    ml: "\u0D38\u0D41\u0D2A\u0D4D\u0D30\u0D2D\u0D3E\u0D24\u0D02",
    sa: "\u0938\u0941\u092A\u094D\u0930\u092D\u093E\u0924\u092E\u094D"
  },
  afternoon: {
    en: "Good afternoon",
    kn: "\u0CB6\u0CC1\u0CAD \u0CAE\u0CA7\u0CCD\u0CAF\u0CBE\u0CB9\u0CCD\u0CA8",
    hi: "\u0936\u0941\u092D \u0926\u094B\u092A\u0939\u0930",
    ta: "\u0BAE\u0BA4\u0BBF\u0BAF \u0BB5\u0BA3\u0B95\u0BCD\u0B95\u0BAE\u0BCD",
    te: "\u0C36\u0C41\u0C2D \u0C2E\u0C27\u0C4D\u0C2F\u0C3E\u0C39\u0C4D\u0C28\u0C02",
    ml: "\u0D36\u0D41\u0D2D \u0D2E\u0D27\u0D4D\u0D2F\u0D3E\u0D39\u0D4D\u0D28\u0D02",
    sa: "\u0936\u0941\u092D\u092E\u0927\u094D\u092F\u093E\u0939\u094D\u0928\u092E\u094D"
  },
  evening: {
    en: "Good evening",
    kn: "\u0CB6\u0CC1\u0CAD \u0CB8\u0C82\u0C9C\u0CC6",
    hi: "\u0936\u0941\u092D \u0938\u0902\u0927\u094D\u092F\u093E",
    ta: "\u0BAE\u0BBE\u0BB2\u0BC8 \u0BB5\u0BA3\u0B95\u0BCD\u0B95\u0BAE\u0BCD",
    te: "\u0C36\u0C41\u0C2D \u0C38\u0C3E\u0C2F\u0C02\u0C24\u0C4D\u0C30\u0C02",
    ml: "\u0D36\u0D41\u0D2D \u0D38\u0D3E\u0D2F\u0D3E\u0D39\u0D4D\u0D28\u0D02",
    sa: "\u0936\u0941\u092D\u0938\u0928\u094D\u0927\u094D\u092F\u093E"
  },
  night: {
    en: "Warm night blessings",
    kn: "\u0CB6\u0CC1\u0CAD \u0CB0\u0CBE\u0CA4\u0CCD\u0CB0\u0CBF",
    hi: "\u0936\u0941\u092D \u0930\u093E\u0924\u094D\u0930\u093F",
    ta: "\u0B87\u0BA9\u0BBF\u0BAF \u0B87\u0BB0\u0BB5\u0BC1 \u0BB5\u0BA3\u0B95\u0BCD\u0B95\u0BAE\u0BCD",
    te: "\u0C36\u0C41\u0C2D \u0C30\u0C3E\u0C24\u0C4D\u0C30\u0C3F",
    ml: "\u0D36\u0D41\u0D2D \u0D30\u0D3E\u0D24\u0D4D\u0D30\u0D3F",
    sa: "\u0936\u0941\u092D\u0930\u093E\u0924\u094D\u0930\u093F\u0903"
  }
};
function getTimeAwareGreeting(timeOfDayRaw, langRaw, localTimeStrRaw) {
  const rawPeriod = String(timeOfDayRaw || "").toLowerCase().trim();
  let period;
  if (rawPeriod === "morning" || rawPeriod === "afternoon" || rawPeriod === "evening" || rawPeriod === "night") {
    period = rawPeriod;
  } else {
    const nowUtcMs = Date.now();
    const istHour = new Date(nowUtcMs + 5.5 * 3600 * 1e3).getUTCHours();
    if (istHour >= 4 && istHour < 12) period = "morning";
    else if (istHour >= 12 && istHour < 17) period = "afternoon";
    else if (istHour >= 17 && istHour < 21) period = "evening";
    else period = "night";
  }
  const langHint = String(langRaw || "en").toLowerCase().trim();
  const short = langHint.startsWith("kn") || langHint === "kannada" ? "kn" : langHint.startsWith("hi") || langHint === "hindi" ? "hi" : langHint.startsWith("ta") || langHint === "tamil" ? "ta" : langHint.startsWith("te") || langHint === "telugu" ? "te" : langHint.startsWith("ml") || langHint === "malayalam" ? "ml" : langHint.startsWith("sa") || langHint === "sanskrit" ? "sa" : "en";
  const greeting = SERVER_TIME_GREETINGS[period][short] || SERVER_TIME_GREETINGS[period].en;
  const toneHint = period === "morning" ? "a calm, encouraging morning conversation (a gentle fresh start to the day)" : period === "afternoon" ? "a steady, supportive afternoon check-in (never use morning greetings)" : period === "evening" ? "a soothing, warm evening chat as the day settles down (never use morning greetings)" : "a serene, comforting late-evening/night conversation wishing peaceful rest (never use morning greetings)";
  return {
    period,
    greeting,
    toneHint,
    localTimeLabel: typeof localTimeStrRaw === "string" ? localTimeStrRaw.trim() : ""
  };
}
function buildScholarSystemInstruction(langName, clientSystemInstruction) {
  const base = typeof clientSystemInstruction === "string" && clientSystemInstruction.trim().length > 40 ? clientSystemInstruction.trim() : JYOTIRVEDA_SCHOLAR_SYSTEM_INSTRUCTION;
  return `${base}

STRICT LANGUAGE LOCK: Respond 100% in ${langName} using its authentic native script and warm, everyday spoken cadence. Never write in English if ${langName} is not English. Never include bullet lists, numbered lists, bold labels, or markdown symbols (**, ##, *, [ ]) in narrative or spoken text.`;
}
function stripMarkdownForSpeech(rawText) {
  return String(rawText || "").replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1").replace(/https?:\/\/\S+/gi, "").replace(/^\s{0,3}#{1,6}\s+/gm, "").replace(/^\s*(?:[-*•]+|\d+[.)])\s+/gm, "").replace(/\*\*/g, "").replace(/__/g, "").replace(/[\[\]`~#*_]/g, "").replace(/\|/g, ", ").replace(/\s*\n+\s*/g, " ").replace(/\s+([.,!?।॥])/g, "$1").replace(/\s+/g, " ").trim();
}
function buildVerbatimTranscriptionPrompt(langName, clientPrompt) {
  if (typeof clientPrompt === "string" && clientPrompt.trim().length > 40) {
    return clientPrompt.trim();
  }
  return `Perform a natural verbatim transcription of the spoken audio.
Rules:
1. Transcribe the user's speech verbatim in its original script (Kannada, Telugu, Malayalam, Hindi, Sanskrit, Tamil, or English)\u2014do not translate or transliterate into Latin script unless English is spoken.
2. Preserve natural spoken cadence, authentic phrasing, and proper punctuation matching the speaker's pauses.
3. Preserve exact pronunciation and traditional spelling of temple names, deities, saints, and Sanskrit terms (such as Vasantika Devi, Jain Muni Sudatta, Kollur Mookambika, Tithi, Nakshatra, Rahu Kalam, Abhijit Muhurta).
4. Do not sanitize, paraphrase, or over-formalize the user's words.
5. Return ONLY the verbatim transcription with no quotes, markdown, or extra commentary.
Hint: Interface language is ${langName}, but always transcribe in the exact language and native script actually spoken.`;
}
async function generateWithModelFallback(params) {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    const missingErr = new Error("GEMINI_API_KEY environment variable is not configured.");
    console.error("[AI Guru Gemini Error]:", missingErr);
    throw missingErr;
  }
  const ai = new GoogleGenAI({ apiKey });
  const candidateModels = [
    "gemini-2.5-flash",
    "gemini-3.8-flash",
    "gemini-3.5-flash-lite",
    "gemini-2.0-flash"
  ];
  const modelErrors = [];
  const invokeWithTimeout = async (model, modelConfig) => {
    let timeoutHandle = null;
    const timeoutPromise = new Promise((_resolve, reject) => {
      timeoutHandle = setTimeout(() => {
        reject(new Error(`Gemini model ${model} timed out after 12000ms`));
      }, 12e3);
    });
    try {
      const result = await Promise.race([
        ai.models.generateContent({
          contents: params.contents,
          ...modelConfig ? { config: modelConfig } : {},
          model
        }),
        timeoutPromise
      ]);
      result._modelUsed = model;
      return result;
    } finally {
      if (timeoutHandle !== null) clearTimeout(timeoutHandle);
    }
  };
  for (const model of candidateModels) {
    const modelConfig = params.config ? { ...params.config } : void 0;
    if (modelConfig && !model.startsWith("gemini-2.5") && "thinkingConfig" in modelConfig) {
      delete modelConfig.thinkingConfig;
    }
    try {
      return await invokeWithTimeout(model, modelConfig);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      if (modelConfig && "thinkingConfig" in modelConfig && /thinking|invalid_argument|400/i.test(errMsg)) {
        try {
          const strippedConfig = { ...modelConfig };
          delete strippedConfig.thinkingConfig;
          return await invokeWithTimeout(model, strippedConfig);
        } catch (retryErr) {
          const retryMsg = retryErr instanceof Error ? retryErr.message : String(retryErr);
          console.error(`[AI Guru Gemini Error] (${model} retry):`, retryErr);
          modelErrors.push(`${model}: ${retryMsg}`);
          continue;
        }
      }
      console.error(`[AI Guru Gemini Error] (${model}):`, err);
      modelErrors.push(`${model}: ${errMsg}`);
    }
  }
  throw new Error(`All Gemini models failed: ${modelErrors.join(" | ")}`);
}
app.get("/api/health", (_req, res) => {
  const hasGeminiKey = Boolean(getGeminiApiKey());
  res.json({
    status: "ok",
    ok: true,
    hasGeminiKey,
    geminiConfigured: hasGeminiKey,
    service: "JyotirVeda Panchang System"
  });
});
app.post("/api/vedic/calculate-birth-chart", (req, res) => {
  try {
    const { birthDate, birthTime, tzOffsetHours = 5.5 } = req.body;
    const [year, month, day] = (birthDate || "1995-05-15").split("-").map(Number);
    let hours = 6, minutes = 0;
    if (birthTime && typeof birthTime === "string" && birthTime.includes(":")) {
      const isPM = /pm/i.test(birthTime);
      const isAM = /am/i.test(birthTime);
      const cleanTime = birthTime.replace(/[^\d:]/g, "");
      const [h, m] = cleanTime.split(":").map(Number);
      if (!isNaN(h)) {
        let hourVal = h;
        if (isPM && hourVal < 12) hourVal += 12;
        if (isAM && hourVal === 12) hourVal = 0;
        hours = hourVal;
      }
      if (!isNaN(m)) minutes = m;
    }
    const tzOffset = Number.isFinite(Number(tzOffsetHours)) ? Number(tzOffsetHours) : 5.5;
    const totalOffsetMinutes = Math.round(tzOffset * 60);
    const utcMs = Date.UTC(year, month - 1, day, hours, minutes, 0) - totalOffsetMinutes * 60 * 1e3;
    const birthDateTimeUTC = new Date(utcMs);
    const computeMoonSidereal = (d) => {
      const time = Astronomy2.MakeTime(d);
      const jdTT = time.tt + 2451545;
      const T = (jdTT - 2451545) / 36525;
      const ayanamsha2 = 23.85709233 + 1.396971278 * T - 3086e-7 * T * T;
      const geoMoonVector = Astronomy2.GeoMoon(d);
      const moonEcliptic = Astronomy2.Ecliptic(geoMoonVector);
      const tropicalMoonLon2 = (moonEcliptic.elon % 360 + 360) % 360;
      const siderealMoonLong2 = ((tropicalMoonLon2 - ayanamsha2) % 360 + 360) % 360;
      return { ayanamsha: ayanamsha2, tropicalMoonLon: tropicalMoonLon2, siderealMoonLong: siderealMoonLong2 };
    };
    const { ayanamsha, tropicalMoonLon, siderealMoonLong } = computeMoonSidereal(birthDateTimeUTC);
    const totalMinutes = siderealMoonLong * 60;
    const nakshatraIndex = Math.floor(totalMinutes / 800) % 27;
    const nakshatraNumber = nakshatraIndex + 1;
    const pada = Math.floor(totalMinutes / 200) % 4 + 1;
    const remainderMinutes = totalMinutes % 800;
    const elapsedPercent = Math.round(remainderMinutes / 800 * 1e3) / 10;
    const remainingPercent = Math.round((100 - elapsedPercent) * 10) / 10;
    const NAKSHATRAS2 = [
      "Ashwini",
      "Bharani",
      "Krittika",
      "Rohini",
      "Mrigashira",
      "Ardra",
      "Punarvasu",
      "Pushya",
      "Ashlesha",
      "Magha",
      "Purva Phalguni",
      "Uttara Phalguni",
      "Hasta",
      "Chitra",
      "Swati",
      "Vishakha",
      "Anuradha",
      "Jyeshtha",
      "Mula",
      "Purva Ashadha",
      "Uttara Ashadha",
      "Shravana",
      "Dhanishta",
      "Shatabhisha",
      "Purva Bhadrapada",
      "Uttara Bhadrapada",
      "Revati"
    ];
    const rashiIndex = Math.floor(siderealMoonLong / 30) % 12;
    const rashiNumber = rashiIndex + 1;
    const rashiDegree = siderealMoonLong % 30;
    const RASHIS = [
      "Mesha (Aries)",
      "Vrishabha (Taurus)",
      "Mithuna (Gemini)",
      "Karka (Cancer)",
      "Simha (Leo)",
      "Kanya (Virgo)",
      "Tula (Libra)",
      "Vrishchika (Scorpio)",
      "Dhanu (Sagittarius)",
      "Makara (Capricorn)",
      "Kumbha (Aquarius)",
      "Meena (Pisces)"
    ];
    const findMoonBoundaryUtcMs = (targetDeltaDeg, maxHours = 72) => {
      const stepMs = 3 * 3600 * 1e3;
      const steps = Math.ceil(maxHours / 3);
      let prevMs = utcMs;
      let prevLon = siderealMoonLong;
      let cum = 0;
      let loMs = utcMs;
      let loCum = 0;
      let hiMs = utcMs + stepMs;
      let found = false;
      for (let i = 1; i <= steps; i++) {
        const curMs = utcMs + i * stepMs;
        const curLon = computeMoonSidereal(new Date(curMs)).siderealMoonLong;
        const delta = (curLon - prevLon + 540) % 360 - 180;
        const nextCum = cum + delta;
        if (nextCum >= targetDeltaDeg) {
          loMs = prevMs;
          loCum = cum;
          hiMs = curMs;
          found = true;
          break;
        }
        prevMs = curMs;
        prevLon = curLon;
        cum = nextCum;
      }
      if (!found) return utcMs + maxHours * 3600 * 1e3;
      let left = loMs;
      let leftLon = computeMoonSidereal(new Date(left)).siderealMoonLong;
      let leftCum = loCum;
      let right = hiMs;
      for (let iter = 0; iter < 20; iter++) {
        const mid = Math.floor((left + right) / 2);
        const midLon = computeMoonSidereal(new Date(mid)).siderealMoonLong;
        const midCum = leftCum + ((midLon - leftLon + 540) % 360 - 180);
        if (midCum >= targetDeltaDeg) {
          right = mid;
        } else {
          left = mid;
          leftLon = midLon;
          leftCum = midCum;
        }
      }
      return right;
    };
    const formatLocalTime = (targetUtcMs) => {
      const localDate = new Date(targetUtcMs + totalOffsetMinutes * 60 * 1e3);
      const h = localDate.getUTCHours();
      const m = localDate.getUTCMinutes();
      const ampm = h >= 12 ? "PM" : "AM";
      const h12 = h % 12 === 0 ? 12 : h % 12;
      return `${String(h12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${ampm}`;
    };
    const nakRemDeg = (nakshatraIndex + 1) * (800 / 60) - siderealMoonLong;
    const rashiRemDeg = (rashiIndex + 1) * 30 - siderealMoonLong;
    const nakEndUtcMs = findMoonBoundaryUtcMs(nakRemDeg, 40);
    const rashiEndUtcMs = findMoonBoundaryUtcMs(rashiRemDeg, 72);
    res.json({
      algorithm: "Shuddha Drik Siddhanta Ganita",
      rashi: RASHIS[rashiIndex],
      rashiIndex,
      rashiNumber,
      rashiDegree: Math.round(rashiDegree * 1e3) / 1e3,
      nakshatra: NAKSHATRAS2[nakshatraIndex],
      nakshatraIndex,
      nakshatraNumber,
      pada,
      totalMinutes: Math.round(totalMinutes * 100) / 100,
      remainderMinutes: Math.round(remainderMinutes * 100) / 100,
      elapsedPercent,
      remainingPercent,
      nakshatraEndTime: formatLocalTime(nakEndUtcMs),
      rashiEndTime: formatLocalTime(rashiEndUtcMs),
      longitude: siderealMoonLong,
      tropicalMoonLon,
      ayanamsha: Math.round(ayanamsha * 1e4) / 1e4,
      birthDateTime: birthDateTimeUTC.toISOString()
    });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : "Calculation error" });
  }
});
app.post("/api/gemini/journal-prompt", async (req, res) => {
  try {
    const { mood, role, pastEntries, todayPanchang, date } = req.body;
    const prompt = `You are a wise Vedic astrology and mindfulness journaling mentor for the JyotirVeda Panchanga system.
The devotee has selected:
- Role/Profile: ${role || "General Devotee"}
- Current Mood/Energy State: ${mood || "Peaceful"}
- Selected Date: ${date || "Today"}
- Current Panchanga Context:
  * Tithi: ${todayPanchang?.tithi?.name || "Sukla Paksha"} (${todayPanchang?.tithi?.description || ""})
  * Nakshatra: ${todayPanchang?.nakshatra?.name || "Rohini"} (Deity: ${todayPanchang?.nakshatra?.deity || "Prajapati"}, Element: ${todayPanchang?.nakshatra?.element || "Earth"})
  * Moon Sign: ${todayPanchang?.moonSign || "Taurus"}
  * Yoga & Karana: ${todayPanchang?.yoga?.name || "Siddha"}, ${todayPanchang?.karana?.name || "Bava"}
  * Auspicious Window: ${todayPanchang?.shubhaTimings?.abhijit || "11:45 AM - 12:35 PM"}
  * Rahu Kalam (Avoid): ${todayPanchang?.ashubhaTimings?.rahuKalam || "04:30 PM - 06:00 PM"}

Recent Past Reflections/Themes from User:
${pastEntries && pastEntries.length > 0 ? JSON.stringify(pastEntries.slice(0, 3)) : "No prior entries recorded yet."}

Generate a personalized, emotionally resonant journaling guide in JSON format. Provide:
1. "astrologicalTheme": A 1-2 sentence description explaining how today's Nakshatra and Tithi cosmic energy interplays with their ${mood} mood and their ${role} life focus.
2. "primaryPrompt": A deep, contemplative reflection prompt for writing in their journal today.
3. "secondaryQuestions": Exactly 3 guiding questions tailored to their role (e.g. if Business: financial clarity, ethical commerce, team harmony; if Marriage: partnership harmony, patience, emotional vows; if General: spiritual growth, gratitude, peace).
4. "vedicGroundingMantra": A traditional soothing Sanskrit mantra or affirmation suitable for their state (with simple English meaning).
5. "suggestedRitualOrAction": A 1-line mindful practical action (e.g., offer water to Surya at morning, light a ghee lamp during Abhijit muhurta, sit quietly for 5 minutes during Rahu Kalam).

Respond ONLY with valid JSON.`;
    const journalLangName = resolveLanguageName(req.body?.language);
    const response = await generateWithModelFallback({
      contents: prompt,
      config: {
        systemInstruction: buildScholarSystemInstruction(journalLangName),
        responseMimeType: "application/json"
      }
    });
    const parsed = JSON.parse(response.text || "{}");
    if (parsed.astrologicalTheme) parsed.astrologicalTheme = stripMarkdownForSpeech(parsed.astrologicalTheme);
    if (parsed.primaryPrompt) parsed.primaryPrompt = stripMarkdownForSpeech(parsed.primaryPrompt);
    if (parsed.suggestedRitualOrAction) parsed.suggestedRitualOrAction = stripMarkdownForSpeech(parsed.suggestedRitualOrAction);
    res.json(parsed);
  } catch (_err) {
    res.json({
      astrologicalTheme: `Today's lunar rhythm invites inner stillness and mindful presence. Align your intentions with the day's auspicious vibrations.`,
      primaryPrompt: `What intentions or feelings are stirring within your heart today, and how can you channel them constructively?`,
      secondaryQuestions: [
        `Where did you feel greatest clarity or peace today?`,
        `What challenge or hesitation can you surrender to higher grace?`,
        `What step aligned with your dharma will you take before sunset?`
      ],
      vedicGroundingMantra: `Om Shanti Shanti Shanti (Om Peace, Peace, Peace)`,
      suggestedRitualOrAction: `Take 3 deep conscious breaths facing the Sun, visualizing radiant light dispelling all doubt.`
    });
  }
});
var VOICE_PERSONA_PROFILES = {
  sa: {
    languageName: "Sanskrit",
    voiceName: "Aoede",
    sampleAsset: "/assets/voice-samples/sent_10_87b7c87d.wav",
    sampleFileRelPath: "public/assets/voice-samples/sent_10_87b7c87d.wav",
    style: "Warm, expressive, natural Indian female voice speaking Sanskrit with authentic cadence, gentle warmth, and smooth connected phrasing"
  },
  ml: {
    languageName: "Malayalam",
    voiceName: "Aoede",
    sampleAsset: "/assets/voice-samples/mlf_01130_00265871390_e5ba1e1d.wav",
    sampleFileRelPath: "public/assets/voice-samples/mlf_01130_00265871390_e5ba1e1d.wav",
    style: "Warm, natural, expressive native Kerala female voice speaking comforting everyday Malayalam at a natural conversational pace"
  },
  kn: {
    languageName: "Kannada",
    voiceName: "Aoede",
    sampleAsset: "/assets/voice-samples/knf_09696_02117259523_51556912.wav",
    sampleFileRelPath: "public/assets/voice-samples/knf_09696_02117259523_51556912.wav",
    style: "Warm, natural, expressive native Karnataka female voice speaking friendly everyday Kannada at a comfortable conversational pace"
  },
  te: {
    languageName: "Telugu",
    voiceName: "Aoede",
    sampleAsset: "/assets/voice-samples/tef_09935_01765757183_a17010c5.wav",
    sampleFileRelPath: "public/assets/voice-samples/tef_09935_01765757183_a17010c5.wav",
    style: "Warm, natural, expressive native Telugu female voice speaking melodic everyday Telugu at a comfortable conversational pace"
  },
  hi: {
    languageName: "Hindi",
    voiceName: "Aoede",
    sampleAsset: "/assets/voice-samples/sent_10_87b7c87d.wav",
    sampleFileRelPath: "public/assets/voice-samples/sent_10_87b7c87d.wav",
    style: "Warm, natural, expressive Indian female voice speaking comforting everyday Hindi at a natural conversational pace"
  },
  ta: {
    languageName: "Tamil",
    voiceName: "Aoede",
    sampleAsset: "/assets/voice-samples/mlf_01130_00265871390_e5ba1e1d.wav",
    sampleFileRelPath: "public/assets/voice-samples/mlf_01130_00265871390_e5ba1e1d.wav",
    style: "Warm, natural, expressive native Tamil female voice speaking soothing everyday Tamil at a natural conversational pace"
  },
  en: {
    languageName: "Indian English",
    voiceName: "Aoede",
    sampleAsset: "/assets/voice-samples/knf_09696_02117259523_51556912.wav",
    sampleFileRelPath: "public/assets/voice-samples/knf_09696_02117259523_51556912.wav",
    style: "Warm, natural, expressive Indian female friend speaking Indian English at a comfortable conversational pace"
  }
};
var TTS_CACHE_VERSION = "v14-gemini-aoede-en-in-bengaluru";
function prepareNaturalSpokenText(rawText, addBreathCues = false) {
  let cleaned = stripMarkdownForSpeech(
    String(rawText || "").replace(/<breath>/gi, ", ")
  ).replace(/(\d{1,2}:\d{2}\s*(?:AM|PM))\s*[-–—]\s*(\d{1,2}:\d{2}\s*(?:AM|PM))/gi, "$1 to $2").replace(/\s*\/\s*/g, ", ").replace(/\s+/g, " ").trim();
  if (addBreathCues && cleaned.length > 35) {
    let breathCount = 0;
    cleaned = cleaned.replace(/([.!?।॥])\s+/g, (match, punct) => {
      breathCount += 1;
      return breathCount <= 3 ? `${punct} <breath> ` : match;
    });
  }
  return cleaned.slice(0, 1800);
}
function ensureWavBase64(base64Data, mimeType) {
  const buf = Buffer.from(base64Data, "base64");
  if (buf.length >= 12 && buf.subarray(0, 4).toString("ascii") === "RIFF") {
    return base64Data;
  }
  const sampleRateMatch = String(mimeType || "").match(/rate=(\d+)/i);
  const sampleRate = sampleRateMatch ? parseInt(sampleRateMatch[1], 10) : 24e3;
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + buf.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(buf.length, 40);
  return Buffer.concat([header, buf]).toString("base64");
}
var TTS_DISK_CACHE_DIR = "/tmp/jyotirveda-tts-cache";
try {
  fs.mkdirSync(TTS_DISK_CACHE_DIR, { recursive: true });
} catch {
}
var ttsServerCache = /* @__PURE__ */ new Map();
var EDGE_TTS_VOICES = {
  en: { primary: "en-IN-NeerjaExpressiveNeural", fallback: "en-IN-NeerjaNeural" },
  kn: { primary: "kn-IN-SapnaNeural" },
  ml: { primary: "ml-IN-SobhanaNeural" },
  te: { primary: "te-IN-ShrutiNeural" },
  ta: { primary: "ta-IN-PallaviNeural" },
  hi: { primary: "hi-IN-SwaraNeural" },
  sa: { primary: "hi-IN-SwaraNeural", rate: "-8%" }
};
function escapeXmlText(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
function generateEdgeSecMsGec() {
  const TRUSTED_CLIENT_TOKEN = "6A5AA1D4EAFF4E9FB37E23D68491D6F4";
  const WIN_EPOCH = 11644473600n;
  const unixSec = BigInt(Math.floor(Date.now() / 1e3));
  let ticks = unixSec + WIN_EPOCH;
  ticks -= ticks % 300n;
  const ticks100ns = ticks * 10000000n;
  return crypto.createHash("sha256").update(`${ticks100ns.toString()}${TRUSTED_CLIENT_TOKEN}`, "ascii").digest("hex").toUpperCase();
}
async function synthesizeEdgeViaWebSocket(spokenText, voiceName, rate) {
  const TRUSTED_CLIENT_TOKEN = "6A5AA1D4EAFF4E9FB37E23D68491D6F4";
  const requestId = crypto.randomUUID().replace(/-/g, "");
  const muid = crypto.randomBytes(16).toString("hex").toUpperCase();
  const secMsGec = generateEdgeSecMsGec();
  const wsUrl = `wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=${TRUSTED_CLIENT_TOKEN}&Sec-MS-GEC=${secMsGec}&Sec-MS-GEC-Version=1-131.0.2903.51&ConnectionId=${requestId}`;
  return await new Promise((resolve, reject) => {
    const chunks = [];
    let settled = false;
    const ws = new WebSocket(wsUrl, {
      headers: {
        Pragma: "no-cache",
        "Cache-Control": "no-cache",
        Origin: "chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold",
        Cookie: `muid=${muid};`,
        "Accept-Encoding": "gzip, deflate, br",
        "Accept-Language": "en-US,en;q=0.9",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0"
      }
    });
    const finish = (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try {
        if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
          ws.close();
        }
      } catch {
      }
      if (err) {
        reject(err instanceof Error ? err : new Error(String(err)));
      } else {
        const combined = Buffer.concat(chunks);
        if (combined.length === 0) {
          reject(new Error(`Edge TTS returned empty audio for ${voiceName}`));
        } else {
          resolve(combined);
        }
      }
    };
    const timer = setTimeout(() => {
      finish(new Error(`Edge TTS timed out for ${voiceName}`));
    }, 25e3);
    ws.on("open", () => {
      const timestamp = (/* @__PURE__ */ new Date()).toUTCString();
      const speechConfigMsg = `X-Timestamp:${timestamp}\r
Content-Type:application/json; charset=utf-8\r
Path:speech.config\r
\r
` + JSON.stringify({
        context: {
          synthesis: {
            audio: {
              metadataoptions: {
                sentenceBoundaryEnabled: "false",
                wordBoundaryEnabled: "false"
              },
              outputFormat: "audio-24khz-48kbitrate-mono-mp3"
            }
          }
        }
      });
      ws.send(speechConfigMsg);
      const xmlLang = voiceName.slice(0, 5) || "en-IN";
      const rateAttr = rate || "+0%";
      const ssml = `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='${xmlLang}'><voice name='${voiceName}'><prosody pitch='+0Hz' rate='${rateAttr}' volume='+0%'>${escapeXmlText(spokenText)}</prosody></voice></speak>`;
      const ssmlMsg = `X-RequestId:${requestId}\r
Content-Type:application/ssml+xml\r
X-Timestamp:${timestamp}\r
Path:ssml\r
\r
${ssml}`;
      ws.send(ssmlMsg);
    });
    ws.on("message", (data, isBinary) => {
      if (settled) return;
      if (!isBinary) {
        const text = data.toString();
        if (text.includes("Path:turn.end")) {
          finish();
        }
        return;
      }
      const buf = Buffer.isBuffer(data) ? data : Array.isArray(data) ? Buffer.concat(data) : Buffer.from(data);
      if (buf.length < 2) return;
      const headerLen = buf.readUInt16BE(0);
      const headerEnd = 2 + headerLen;
      if (headerEnd > buf.length) return;
      const headerStr = buf.subarray(2, headerEnd).toString("utf8");
      if (headerStr.includes("Path:audio")) {
        const audioData = buf.subarray(headerEnd);
        if (audioData.length > 0) {
          chunks.push(audioData);
        }
      }
    });
    ws.on("error", (err) => finish(err));
    ws.on("close", () => {
      if (!settled) {
        if (chunks.length > 0) {
          finish();
        } else {
          finish(new Error(`Edge TTS WebSocket closed before audio received (${voiceName})`));
        }
      }
    });
  });
}
async function synthesizeWithEdgeTts(spokenText, shortCode) {
  const voiceCfg = EDGE_TTS_VOICES[shortCode] || EDGE_TTS_VOICES.en;
  const candidateVoices = voiceCfg.fallback ? [voiceCfg.primary, voiceCfg.fallback] : [voiceCfg.primary];
  let lastErr = null;
  for (const voiceName of candidateVoices) {
    try {
      const mp3Buffer = await synthesizeEdgeViaWebSocket(spokenText, voiceName, voiceCfg.rate);
      return {
        audioBase64: mp3Buffer.toString("base64"),
        mimeType: "audio/mpeg",
        voiceName,
        modelUsed: "msedge-tts",
        referenceMode: `edge_neural_${shortCode}`
      };
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr || "Edge TTS synthesis failed"));
}
var modelCooldownUntil = /* @__PURE__ */ new Map();
async function synthesizeWithGemini25Tts(spokenText, profile, shortCode = "en") {
  const ttsClient = getAi();
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing or empty on the server environment.");
  }
  const normalizedLang = String(shortCode || "en").toLowerCase().slice(0, 2);
  const promptText = normalizedLang === "en" ? `Speak in a clear, gentle, natural Indian English accent (en-IN) as spoken in Bengaluru/Mangaluru, pronouncing Sanskrit words authentically (like Rashi, Nakshatra, Muhurta, Samhita, Sahana): ${spokenText}` : `Speak warmly, gently, and naturally like a caring Indian friend in ${profile.languageName}: ${spokenText}`;
  const candidateModels = [
    { model: "gemini-2.5-flash-preview-tts", referenceMode: "gemini_25_flash_tts_aoede" },
    { model: "gemini-2.5-pro-preview-tts", referenceMode: "gemini_25_pro_tts_aoede" }
  ];
  const now = Date.now();
  const errorReasons = [];
  const callRestTts = async (model, includeSpeechConfig) => {
    const restUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const generationConfig = {
      responseModalities: ["AUDIO"]
    };
    if (includeSpeechConfig) {
      generationConfig.speechConfig = {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: "Aoede" }
        }
      };
    }
    const restRes = await fetch(restUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: promptText }]
          }
        ],
        generationConfig
      })
    });
    const restText = await restRes.text();
    if (!restRes.ok) {
      throw new Error(`REST ${restRes.status}: ${restText}`);
    }
    const restJson = JSON.parse(restText);
    return restJson.candidates?.[0]?.content?.parts?.[0]?.inlineData;
  };
  for (const candidate of candidateModels) {
    if ((modelCooldownUntil.get(candidate.model) || 0) > now) continue;
    try {
      const restInline = await callRestTts(candidate.model, true);
      if (restInline?.data) {
        return {
          wavBase64: ensureWavBase64(restInline.data, restInline.mimeType),
          modelUsed: candidate.model,
          referenceMode: `${candidate.referenceMode}_rest`
        };
      }
    } catch (restErr1) {
      const restMsg1 = restErr1 instanceof Error ? restErr1.message : String(restErr1);
      if (restMsg1.includes("speechConfig")) {
        try {
          const restInlineNoSpeech = await callRestTts(candidate.model, false);
          if (restInlineNoSpeech?.data) {
            return {
              wavBase64: ensureWavBase64(restInlineNoSpeech.data, restInlineNoSpeech.mimeType),
              modelUsed: candidate.model,
              referenceMode: `${candidate.referenceMode}_rest_audio`
            };
          }
        } catch (restErr2) {
          errorReasons.push(
            `${candidate.model} (REST fallback): ${restErr2 instanceof Error ? restErr2.message : String(restErr2)}`
          );
        }
      } else {
        try {
          const response = await ttsClient.models.generateContent({
            model: candidate.model,
            contents: [
              {
                role: "user",
                parts: [{ text: promptText }]
              }
            ],
            config: {
              responseModalities: ["AUDIO"],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: "Aoede" }
                }
              }
            }
          });
          const part = response.candidates?.[0]?.content?.parts?.[0];
          if (part?.inlineData?.data) {
            const wavBase64 = ensureWavBase64(part.inlineData.data, part.inlineData.mimeType);
            return {
              wavBase64,
              modelUsed: candidate.model,
              referenceMode: candidate.referenceMode
            };
          }
          errorReasons.push(`${candidate.model}: Empty audio response`);
        } catch (sdkErr) {
          const sdkMsg = sdkErr instanceof Error ? sdkErr.message : String(sdkErr);
          errorReasons.push(`${candidate.model}: ${restMsg1} | SDK: ${sdkMsg}`);
        }
      }
      const joined = errorReasons[errorReasons.length - 1] || restMsg1;
      if (joined.includes("429") || joined.includes("RESOURCE_EXHAUSTED") || joined.includes("quota")) {
        modelCooldownUntil.set(candidate.model, Date.now() + 15 * 60 * 1e3);
      }
    }
  }
  throw new Error(errorReasons.join(" | ") || "No audio generated from Gemini TTS");
}
var GOOGLE_TTS_LANG_MAP = {
  en: "en-IN",
  kn: "kn",
  ml: "ml",
  te: "te",
  ta: "ta",
  hi: "hi",
  sa: "hi"
};
function splitTtsShortChunks(text, maxLen = 175) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];
  const sentences = clean.split(/(?<=[.!?।॥,])\s+/).filter(Boolean);
  const chunks = [];
  let buf = "";
  for (const s of sentences) {
    if ((buf ? `${buf} ${s}` : s).length <= maxLen) {
      buf = buf ? `${buf} ${s}` : s;
    } else {
      if (buf) chunks.push(buf);
      if (s.length <= maxLen) {
        buf = s;
      } else {
        const words = s.split(" ");
        let wBuf = "";
        for (const w of words) {
          if ((wBuf ? `${wBuf} ${w}` : w).length <= maxLen) {
            wBuf = wBuf ? `${wBuf} ${w}` : w;
          } else {
            if (wBuf) chunks.push(wBuf);
            wBuf = w.slice(0, maxLen);
          }
        }
        buf = wBuf;
      }
    }
  }
  if (buf) chunks.push(buf);
  return chunks;
}
async function synthesizeWithGoogleTranslateTts(spokenText, shortCode) {
  const tl = GOOGLE_TTS_LANG_MAP[shortCode] || "en";
  const chunks = splitTtsShortChunks(spokenText, 175);
  const mp3Parts = [];
  for (const chunk of chunks) {
    const url = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(chunk)}`;
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
      }
    });
    if (!res.ok) {
      const altUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(chunk)}`;
      const altRes = await fetch(altUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
        }
      });
      if (!altRes.ok) {
        throw new Error(`Google HTTP TTS failed: ${altRes.status}`);
      }
      mp3Parts.push(Buffer.from(await altRes.arrayBuffer()));
    } else {
      mp3Parts.push(Buffer.from(await res.arrayBuffer()));
    }
  }
  const combined = Buffer.concat(mp3Parts);
  if (combined.length === 0) {
    throw new Error("Google HTTP TTS returned empty audio");
  }
  return {
    audioBase64: combined.toString("base64"),
    mimeType: "audio/mpeg",
    voiceName: `google-neural-${tl}`,
    modelUsed: "google-translate-tts",
    referenceMode: `google_http_tts_${shortCode}`
  };
}
async function synthesizeMultilingualTts(spokenText, shortCode, profile) {
  const hasGeminiKey = Boolean(getGeminiApiKey());
  if (hasGeminiKey) {
    try {
      const geminiResult = await synthesizeWithGemini25Tts(
        spokenText,
        {
          ...profile,
          voiceName: "Aoede"
        },
        shortCode
      );
      return {
        audioBase64: geminiResult.wavBase64,
        mimeType: "audio/wav",
        voiceName: "Aoede",
        modelUsed: geminiResult.modelUsed,
        referenceMode: geminiResult.referenceMode
      };
    } catch (geminiErr) {
      const msg = geminiErr instanceof Error ? geminiErr.message : String(geminiErr);
      console.warn("[TTS] Gemini Aoede TTS attempt failed, retrying Edge fallback only if quota exhausted:", msg);
    }
  }
  try {
    return await synthesizeWithEdgeTts(spokenText, shortCode);
  } catch (edgeErr) {
    const edgeMsg = edgeErr instanceof Error ? edgeErr.message : String(edgeErr);
    console.warn("[TTS] Edge TTS unavailable, falling back to multilingual HTTP TTS:", edgeMsg);
    return await synthesizeWithGoogleTranslateTts(spokenText, shortCode);
  }
}
function getDiskCacheHit(hashKey, shortCode, profile) {
  try {
    const wavPath = path.join(TTS_DISK_CACHE_DIR, `${hashKey}.wav`);
    if (fs.existsSync(wavPath)) {
      return {
        audioBase64: fs.readFileSync(wavPath).toString("base64"),
        mimeType: "audio/wav",
        voiceName: profile.voiceName,
        sampleAsset: profile.sampleAsset || null,
        modelUsed: "gemini-2.5-flash-preview-tts",
        referenceMode: "gemini_25_flash_tts_aoede_cache"
      };
    }
    const mp3Path = path.join(TTS_DISK_CACHE_DIR, `${hashKey}.mp3`);
    if (fs.existsSync(mp3Path)) {
      const voiceCfg = EDGE_TTS_VOICES[shortCode] || EDGE_TTS_VOICES.en;
      return {
        audioBase64: fs.readFileSync(mp3Path).toString("base64"),
        mimeType: "audio/mpeg",
        voiceName: voiceCfg.primary,
        sampleAsset: profile.sampleAsset || null,
        modelUsed: "msedge-tts",
        referenceMode: `edge_neural_${shortCode}_cache`
      };
    }
  } catch {
  }
  return null;
}
function saveTtsCache(cacheKey, hashKey, entry) {
  if (ttsServerCache.size >= 100) {
    const oldestKey = ttsServerCache.keys().next().value;
    if (oldestKey) ttsServerCache.delete(oldestKey);
  }
  ttsServerCache.set(cacheKey, entry);
  try {
    const ext = /mpeg|mp3/i.test(entry.mimeType) ? "mp3" : "wav";
    fs.writeFileSync(path.join(TTS_DISK_CACHE_DIR, `${hashKey}.${ext}`), Buffer.from(entry.audioBase64, "base64"));
  } catch {
  }
}
app.post("/api/gemini/tts", async (req, res) => {
  try {
    const { text, language = "en" } = req.body || {};
    if (!text || typeof text !== "string" || !text.trim()) {
      return res.status(400).json({ error: "text is required" });
    }
    const shortCode = String(language || "en").toLowerCase().slice(0, 2);
    const baseProfile = VOICE_PERSONA_PROFILES[shortCode] || VOICE_PERSONA_PROFILES.en;
    const profile = { ...baseProfile, voiceName: "Aoede" };
    const liteText = prepareNaturalSpokenText(text, false);
    const cacheKey = `${TTS_CACHE_VERSION}::${shortCode}::${liteText}`;
    const cachedHit = ttsServerCache.get(cacheKey);
    if (cachedHit) {
      return res.json({
        ...cachedHit,
        language: shortCode
      });
    }
    const hashKey = crypto.createHash("sha1").update(`${TTS_CACHE_VERSION}|${shortCode}|${profile.voiceName}|${profile.sampleAsset}|${liteText}`).digest("hex");
    const diskHit = getDiskCacheHit(hashKey, shortCode, profile);
    if (diskHit) {
      ttsServerCache.set(cacheKey, diskHit);
      return res.json({
        ...diskHit,
        language: shortCode
      });
    }
    const result = await synthesizeMultilingualTts(liteText, shortCode, profile);
    const entry = {
      audioBase64: result.audioBase64,
      mimeType: result.mimeType,
      voiceName: result.voiceName,
      sampleAsset: profile.sampleAsset || null,
      modelUsed: result.modelUsed,
      referenceMode: result.referenceMode
    };
    saveTtsCache(cacheKey, hashKey, entry);
    res.json({
      ...entry,
      language: shortCode
    });
  } catch (err) {
    const exactMessage = err instanceof Error ? err.message : "Unable to generate natural speech audio";
    console.error("TTS error:", exactMessage);
    res.status(502).json({
      error: exactMessage
    });
  }
});
app.post("/api/gemini/tts-stream", async (req, res) => {
  const { text, language = "en" } = req.body || {};
  if (!text || typeof text !== "string" || !text.trim()) {
    return res.status(400).json({ error: "text is required" });
  }
  const shortCode = String(language || "en").toLowerCase().slice(0, 2);
  const profile = VOICE_PERSONA_PROFILES[shortCode] || VOICE_PERSONA_PROFILES.en;
  const liteText = prepareNaturalSpokenText(text, false);
  const cacheKey = `${TTS_CACHE_VERSION}::${shortCode}::${liteText}`;
  const hashKey = crypto.createHash("sha1").update(`${TTS_CACHE_VERSION}|${shortCode}|${profile.voiceName}|${profile.sampleAsset}|${liteText}`).digest("hex");
  res.setHeader("Content-Type", "application/x-ndjson; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  if (typeof res.flushHeaders === "function") {
    res.flushHeaders();
  }
  const writeEvent = (obj) => {
    if (!res.writableEnded) {
      res.write(`${JSON.stringify(obj)}
`);
    }
  };
  const wavBase64ToPcm24k = (wavB64) => {
    const buf = Buffer.from(wavB64, "base64");
    if (buf.length > 44 && buf.subarray(0, 4).toString("ascii") === "RIFF") {
      return buf.subarray(44).toString("base64");
    }
    return wavB64;
  };
  const emitAudioEntry = (entry, cached = false) => {
    if (/mpeg|mp3/i.test(entry.mimeType)) {
      writeEvent({
        audioBase64: entry.audioBase64,
        mimeType: entry.mimeType,
        modelUsed: entry.modelUsed,
        referenceMode: entry.referenceMode,
        cached
      });
    } else {
      writeEvent({
        pcm24k: wavBase64ToPcm24k(entry.audioBase64),
        sampleRate: 24e3,
        modelUsed: entry.modelUsed,
        referenceMode: entry.referenceMode,
        cached
      });
    }
    writeEvent({ done: true });
  };
  const memHit = ttsServerCache.get(cacheKey);
  if (memHit?.audioBase64) {
    emitAudioEntry(memHit, true);
    return res.end();
  }
  const diskHit = getDiskCacheHit(hashKey, shortCode, profile);
  if (diskHit) {
    ttsServerCache.set(cacheKey, diskHit);
    emitAudioEntry(diskHit, true);
    return res.end();
  }
  try {
    const result = await synthesizeMultilingualTts(liteText, shortCode, profile);
    const entry = {
      audioBase64: result.audioBase64,
      mimeType: result.mimeType,
      voiceName: result.voiceName,
      sampleAsset: profile.sampleAsset || null,
      modelUsed: result.modelUsed,
      referenceMode: result.referenceMode
    };
    saveTtsCache(cacheKey, hashKey, entry);
    emitAudioEntry(entry, false);
    if (!res.writableEnded) res.end();
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[TTS stream] Failed:", msg);
    writeEvent({ error: msg || "Unable to generate speech audio" });
    if (!res.writableEnded) res.end();
  }
});
app.post("/api/gemini/audio-bulletin", async (req, res) => {
  try {
    const { panchangData, role, language, timeOfDay, localTimeStr } = req.body;
    const langCode = (language || "en").toLowerCase();
    const langName = langCode === "kn" || langCode === "kannada" ? "Kannada" : langCode === "hi" || langCode === "hindi" ? "Hindi" : langCode === "te" || langCode === "telugu" ? "Telugu" : langCode === "ta" || langCode === "tamil" ? "Tamil" : langCode === "ml" || langCode === "malayalam" ? "Malayalam" : langCode === "sa" || langCode === "sanskrit" ? "Sanskrit" : "English";
    const timeInfo = getTimeAwareGreeting(timeOfDay, langCode, localTimeStr);
    const prompt = `You are a warm, caring native ${langName} close friend who knows Vedic Panchanga well and is having ${timeInfo.toneHint} ("Panchanga Shravana")\u2014never a formal announcer or bot reading fields as-is.
Context:
- Devotee Occupation/Role: ${role || "General Devotee"}
- Target Language: ${langName}
- Listener Local Time Period: ${timeInfo.period}${timeInfo.localTimeLabel ? ` (${timeInfo.localTimeLabel})` : ""}
- Natural Greeting for This Hour: "${timeInfo.greeting}" (CRITICAL: Greet naturally for ${timeInfo.period} using "${timeInfo.greeting}" or equivalent\u2014NEVER use morning greetings like Shubhodaya, Suprabhatam, or "start your morning" unless Listener Local Time Period is "morning"!)
- Date: ${panchangData?.dateStr || ""}
- Tithi: ${panchangData?.tithi?.name || ""} (Ends: ${panchangData?.tithi?.endTime || ""})
- Nakshatra: ${panchangData?.nakshatra?.name || ""} (Ends: ${panchangData?.nakshatra?.endTime || ""})
- Vara: ${panchangData?.vara || ""}
- Yoga: ${panchangData?.yoga?.name || ""}
- Karana: ${panchangData?.karana?.name || ""}
- Abhijit Muhurta: ${panchangData?.shubhaTimings?.abhijit || ""}
- Rahu Kalam: ${panchangData?.ashubhaTimings?.rahuKalam || ""}
- Yamaganda: ${panchangData?.ashubhaTimings?.yamaganda || ""}
- Durmuhurta: ${Array.isArray(panchangData?.durMuhurtas) ? panchangData.durMuhurtas.join(", ") : panchangData?.ashubhaTimings?.durMuhurta || ""}
- Agni Vasa: ${panchangData?.agniVasa || ""} | Chandra Vasa: ${panchangData?.chandraVasa || ""}
- Disha Shoola: ${panchangData?.dishaShoola || ""} | Rahukala Vasa: ${panchangData?.rahukalaVasa || ""}
- Chandrashtama Rashi: ${panchangData?.chandrashtamaRashi || ""}
- Sarvartha Siddhi Yoga: ${panchangData?.hasSarvarthaSiddhi ? "Yes" : "No"} | Dravida Solar Day: ${panchangData?.dravidaSolarDay ?? ""}
- Special Festival/Event: ${panchangData?.specialEvents?.map((e) => e.title).join(", ") || "Nitya Panchanga"}

CRITICAL: Write as warm, relaxed, close-friend everyday speech in authentic ${langName} script (Kannada for Kannada, Malayalam for Malayalam, Devanagari for Hindi/Sanskrit, Telugu for Telugu, Tamil for Tamil, English for English)\u2014NEVER recite the fields stiffly as-is! Avoid slashes, hyphens in times, pipes, or bullet symbols; weave today's Tithi, Nakshatra, Abhijit Muhurta, and Rahu Kalam naturally into encouraging, friendly advice:
1. "sankalpaIntro": Warm, affectionate friend-like greeting in ${langName} script (1 short natural sentence).
2. "dailyNarration": A relaxed, comforting spoken chat (approx 65-95 words in ${langName}) flowing like a good friend sitting beside you, naturally sharing today's vibe, when to start key work (Abhijit Muhurta), and when to pause and take it easy (Rahu Kalam) for ${role}.
3. "summaryText": A warm 1-2 line summary in ${langName}.
4. "recommendedPuja": 1 gentle, friendly suggestion for today's prayer or quiet moment in ${langName}.

Respond ONLY with valid JSON with keys: "sankalpaIntro", "dailyNarration", "summaryText", "recommendedPuja".`;
    const response = await generateWithModelFallback({
      contents: prompt,
      config: {
        systemInstruction: buildScholarSystemInstruction(langName),
        responseMimeType: "application/json"
      }
    });
    const parsed = JSON.parse(response.text || "{}");
    if (parsed.sankalpaIntro) parsed.sankalpaIntro = stripMarkdownForSpeech(parsed.sankalpaIntro);
    if (parsed.dailyNarration) parsed.dailyNarration = stripMarkdownForSpeech(parsed.dailyNarration);
    if (parsed.summaryText) parsed.summaryText = stripMarkdownForSpeech(parsed.summaryText);
    if (parsed.recommendedPuja) parsed.recommendedPuja = stripMarkdownForSpeech(parsed.recommendedPuja);
    res.json(parsed);
  } catch (_err) {
    const langCode = (req.body?.language || "en").toLowerCase();
    const fallbackTime = getTimeAwareGreeting(req.body?.timeOfDay, langCode, req.body?.localTimeStr);
    if (langCode === "kn" || langCode === "kannada") {
      res.json({
        sankalpaIntro: `${fallbackTime.greeting}, \u0CB9\u0CB0\u0CBF\u0C83 \u0C93\u0C82 \u0CB6\u0CCD\u0CB0\u0CC0 \u0C97\u0CC1\u0CB0\u0CC1\u0CAD\u0CCD\u0CAF\u0CCB \u0CA8\u0CAE\u0C83.`,
        dailyNarration: "\u0C87\u0C82\u0CA6\u0CBF\u0CA8 \u0CAA\u0C82\u0C9A\u0CBE\u0C82\u0C97\u0CA6 \u0CAA\u0CCD\u0CB0\u0C95\u0CBE\u0CB0, \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CAE\u0CC1\u0C96\u0CCD\u0CAF\u0CB5\u0CBE\u0CA6 \u0C95\u0CC6\u0CB2\u0CB8\u0C97\u0CB3\u0CA8\u0CCD\u0CA8\u0CC1 \u0C85\u0CAD\u0CBF\u0C9C\u0CBF\u0CA4\u0CCD \u0CAE\u0CC1\u0CB9\u0CC2\u0CB0\u0CCD\u0CA4\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF \u0C86\u0CB0\u0C82\u0CAD\u0CBF\u0CB8\u0CBF\u0CA6\u0CB0\u0CC6 \u0CAC\u0CB9\u0CB3 \u0C92\u0CB3\u0CCD\u0CB3\u0CC6\u0CAF\u0CA6\u0CC1. \u0CB0\u0CBE\u0CB9\u0CC1\u0C95\u0CBE\u0CB2\u0CA6 \u0CB8\u0CAE\u0CAF\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF \u0CB9\u0CCA\u0CB8 \u0C92\u0CAA\u0CCD\u0CAA\u0C82\u0CA6\u0C97\u0CB3\u0CA8\u0CCD\u0CA8\u0CC1 \u0CB8\u0CCD\u0CB5\u0CB2\u0CCD\u0CAA \u0CAE\u0CC1\u0C82\u0CA6\u0CC2\u0CA1\u0CBF. \u0CAE\u0CA8\u0CC6\u0CAF\u0CB2\u0CCD\u0CB2\u0CBF \u0CA6\u0CC7\u0CB5\u0CB0\u0CBF\u0C97\u0CC6 \u0CA4\u0CC1\u0CAA\u0CCD\u0CAA\u0CA6 \u0CA6\u0CC0\u0CAA \u0CB9\u0C9A\u0CCD\u0C9A\u0CBF, \u0CB6\u0CBE\u0C82\u0CA4\u0CBF\u0CAF\u0CBF\u0C82\u0CA6 \u0CB8\u0CAE\u0CAF\u0CB5\u0CA8\u0CCD\u0CA8\u0CC1 \u0C95\u0CB3\u0CC6\u0CAF\u0CBF\u0CB0\u0CBF.",
        summaryText: "\u0C87\u0C82\u0CA6\u0CBF\u0CA8 \u0CB6\u0CC1\u0CAD \u0CAE\u0CC1\u0CB9\u0CC2\u0CB0\u0CCD\u0CA4 \u0CB9\u0CBE\u0C97\u0CC2 \u0CAA\u0C82\u0C9A\u0CBE\u0C82\u0C97 \u0CAB\u0CB2\u0C97\u0CB3\u0CC1.",
        recommendedPuja: "\u0CB6\u0CCD\u0CB0\u0CC0 \u0C97\u0CA3\u0CAA\u0CA4\u0CBF\u0C97\u0CC6 \u0CA4\u0CC1\u0CAA\u0CCD\u0CAA\u0CA6 \u0CA6\u0CC0\u0CAA \u0CB9\u0C9A\u0CCD\u0C9A\u0CBF \u0CAA\u0CCD\u0CB0\u0CBE\u0CB0\u0CCD\u0CA5\u0CBF\u0CB8\u0CBF."
      });
    } else if (langCode === "ml" || langCode === "malayalam") {
      res.json({
        sankalpaIntro: `${fallbackTime.greeting}, \u0D39\u0D30\u0D3F\u0D03 \u0D13\u0D02.`,
        dailyNarration: "\u0D07\u0D28\u0D4D\u0D28\u0D24\u0D4D\u0D24\u0D46 \u0D2A\u0D1E\u0D4D\u0D1A\u0D3E\u0D02\u0D17\u0D02 \u0D05\u0D28\u0D41\u0D38\u0D30\u0D3F\u0D1A\u0D4D\u0D1A\u0D4D, \u0D2A\u0D4D\u0D30\u0D27\u0D3E\u0D28 \u0D15\u0D3E\u0D30\u0D4D\u0D2F\u0D19\u0D4D\u0D19\u0D7E \u0D05\u0D2D\u0D3F\u0D1C\u0D3F\u0D24\u0D4D\u0D24\u0D4D \u0D2E\u0D41\u0D39\u0D42\u0D7C\u0D24\u0D4D\u0D24\u0D24\u0D4D\u0D24\u0D3F\u0D7D \u0D24\u0D41\u0D1F\u0D19\u0D4D\u0D19\u0D41\u0D28\u0D4D\u0D28\u0D24\u0D4D \u0D35\u0D33\u0D30\u0D46 \u0D36\u0D41\u0D2D\u0D15\u0D30\u0D2E\u0D3E\u0D23\u0D4D. \u0D30\u0D3E\u0D39\u0D41\u0D15\u0D3E\u0D32 \u0D38\u0D2E\u0D2F\u0D24\u0D4D\u0D24\u0D4D \u0D35\u0D32\u0D3F\u0D2F \u0D24\u0D40\u0D30\u0D41\u0D2E\u0D3E\u0D28\u0D19\u0D4D\u0D19\u0D7E \u0D12\u0D34\u0D3F\u0D35\u0D3E\u0D15\u0D4D\u0D15\u0D3E\u0D7B \u0D36\u0D4D\u0D30\u0D26\u0D4D\u0D27\u0D3F\u0D15\u0D4D\u0D15\u0D41\u0D2E\u0D32\u0D4D\u0D32\u0D4B. \u0D35\u0D3F\u0D33\u0D15\u0D4D\u0D15\u0D4D \u0D24\u0D46\u0D33\u0D3F\u0D2F\u0D3F\u0D1A\u0D4D\u0D1A\u0D4D \u0D2E\u0D28\u0D38\u0D4D\u0D38\u0D2E\u0D3E\u0D27\u0D3E\u0D28\u0D24\u0D4D\u0D24\u0D4B\u0D1F\u0D46 \u0D2A\u0D4D\u0D30\u0D3E\u0D7C\u0D24\u0D4D\u0D25\u0D3F\u0D15\u0D4D\u0D15\u0D41\u0D15.",
        summaryText: "\u0D07\u0D28\u0D4D\u0D28\u0D24\u0D4D\u0D24\u0D46 \u0D36\u0D41\u0D2D \u0D2E\u0D41\u0D39\u0D42\u0D7C\u0D24\u0D4D\u0D24\u0D35\u0D41\u0D02 \u0D2A\u0D1E\u0D4D\u0D1A\u0D3E\u0D02\u0D17 \u0D2B\u0D32\u0D19\u0D4D\u0D19\u0D33\u0D41\u0D02.",
        recommendedPuja: "\u0D2E\u0D28\u0D38\u0D4D\u0D38\u0D3F\u0D7D \u0D2D\u0D17\u0D35\u0D3E\u0D28\u0D46 \u0D27\u0D4D\u0D2F\u0D3E\u0D28\u0D3F\u0D1A\u0D4D\u0D1A\u0D4D \u0D28\u0D46\u0D2F\u0D4D \u0D35\u0D3F\u0D33\u0D15\u0D4D\u0D15\u0D4D \u0D24\u0D46\u0D33\u0D3F\u0D2F\u0D3F\u0D15\u0D4D\u0D15\u0D41\u0D15."
      });
    } else if (langCode === "sa" || langCode === "sanskrit") {
      res.json({
        sankalpaIntro: `${fallbackTime.greeting}, \u0939\u0930\u093F\u0903 \u0950 \u0936\u094D\u0930\u0940\u0917\u0941\u0930\u0941\u092D\u094D\u092F\u094B \u0928\u092E\u0903\u0964`,
        dailyNarration: "\u0905\u0926\u094D\u092F\u0924\u0928\u092A\u091E\u094D\u091A\u093E\u0919\u094D\u0917\u093E\u0928\u0941\u0938\u093E\u0930\u0902, \u092E\u0941\u0916\u094D\u092F\u0915\u093E\u0930\u094D\u092F\u093E\u0923\u093F \u0905\u092D\u093F\u091C\u093F\u0924\u094D\u092E\u0941\u0939\u0942\u0930\u094D\u0924\u0947 \u0906\u0930\u092D\u0928\u094D\u0924\u0947 \u091A\u0947\u0924\u094D \u0905\u0924\u093F\u0936\u0941\u092D\u0902 \u092D\u0935\u0924\u093F\u0964 \u0930\u093E\u0939\u0941\u0915\u093E\u0932\u0947 \u0928\u0942\u0924\u0928\u0928\u093F\u0930\u094D\u0923\u092F\u093E\u0928\u094D \u0915\u093F\u091E\u094D\u091A\u093F\u0924\u094D \u0938\u094D\u0925\u0917\u092F\u0928\u094D\u0924\u0941\u0964 \u0926\u0947\u0935\u0938\u094D\u092F \u092A\u0941\u0930\u0924\u0903 \u0926\u0940\u092A\u0902 \u092A\u094D\u0930\u091C\u094D\u0935\u093E\u0932\u094D\u092F \u0936\u093E\u0928\u094D\u0924\u094D\u092F\u0928\u0941\u092D\u0935\u0902 \u0932\u092D\u0928\u094D\u0924\u093E\u092E\u094D\u0964",
        summaryText: "\u0905\u0926\u094D\u092F\u0924\u0928\u0902 \u0936\u0941\u092D\u092E\u0941\u0939\u0942\u0930\u094D\u0924\u0902 \u092A\u091E\u094D\u091A\u093E\u0919\u094D\u0917\u092B\u0932\u093E\u0928\u093F \u091A\u0964",
        recommendedPuja: "\u092D\u0917\u0935\u0924\u0903 \u0917\u0923\u0947\u0936\u0938\u094D\u092F \u0938\u094D\u092E\u0930\u0923\u0902 \u0915\u0943\u0924\u094D\u0935\u093E \u0918\u0943\u0924\u0926\u0940\u092A\u0902 \u092A\u094D\u0930\u091C\u094D\u0935\u093E\u0932\u092F\u0928\u094D\u0924\u0941\u0964"
      });
    } else if (langCode === "te" || langCode === "telugu") {
      res.json({
        sankalpaIntro: `${fallbackTime.greeting}, \u0C39\u0C30\u0C3F\u0C03 \u0C13\u0C02.`,
        dailyNarration: "\u0C28\u0C47\u0C1F\u0C3F \u0C2A\u0C02\u0C1A\u0C3E\u0C02\u0C17\u0C02 \u0C2A\u0C4D\u0C30\u0C15\u0C3E\u0C30\u0C02, \u0C2E\u0C41\u0C16\u0C4D\u0C2F\u0C2E\u0C48\u0C28 \u0C2A\u0C28\u0C41\u0C32\u0C28\u0C41 \u0C05\u0C2D\u0C3F\u0C1C\u0C3F\u0C24\u0C4D \u0C2E\u0C41\u0C39\u0C42\u0C30\u0C4D\u0C24\u0C02\u0C32\u0C4B \u0C2A\u0C4D\u0C30\u0C3E\u0C30\u0C02\u0C2D\u0C3F\u0C38\u0C4D\u0C24\u0C47 \u0C1A\u0C3E\u0C32\u0C3E \u0C2E\u0C02\u0C1A\u0C3F\u0C26\u0C3F. \u0C30\u0C3E\u0C39\u0C41\u0C15\u0C3E\u0C32\u0C02 \u0C38\u0C2E\u0C2F\u0C02\u0C32\u0C4B \u0C15\u0C4A\u0C24\u0C4D\u0C24 \u0C12\u0C2A\u0C4D\u0C2A\u0C02\u0C26\u0C3E\u0C32\u0C28\u0C41 \u0C15\u0C3E\u0C38\u0C4D\u0C24 \u0C35\u0C3E\u0C2F\u0C3F\u0C26\u0C3E \u0C35\u0C47\u0C2F\u0C02\u0C21\u0C3F. \u0C07\u0C02\u0C1F\u0C4D\u0C32\u0C4B \u0C26\u0C40\u0C2A\u0C02 \u0C35\u0C46\u0C32\u0C3F\u0C17\u0C3F\u0C02\u0C1A\u0C3F, \u0C2A\u0C4D\u0C30\u0C36\u0C3E\u0C02\u0C24\u0C02\u0C17\u0C3E \u0C26\u0C48\u0C35\u0C3E\u0C28\u0C4D\u0C28\u0C3F \u0C2A\u0C4D\u0C30\u0C3E\u0C30\u0C4D\u0C25\u0C3F\u0C02\u0C1A\u0C02\u0C21\u0C3F.",
        summaryText: "\u0C28\u0C47\u0C1F\u0C3F \u0C36\u0C41\u0C2D \u0C2E\u0C41\u0C39\u0C42\u0C30\u0C4D\u0C24\u0C02 \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C2A\u0C02\u0C1A\u0C3E\u0C02\u0C17 \u0C35\u0C3F\u0C36\u0C47\u0C37\u0C3E\u0C32\u0C41.",
        recommendedPuja: "\u0C36\u0C4D\u0C30\u0C40 \u0C17\u0C23\u0C2A\u0C24\u0C3F\u0C15\u0C3F \u0C28\u0C47\u0C24\u0C3F \u0C26\u0C40\u0C2A\u0C02 \u0C35\u0C46\u0C32\u0C3F\u0C17\u0C3F\u0C02\u0C1A\u0C3F \u0C28\u0C2E\u0C38\u0C4D\u0C15\u0C30\u0C3F\u0C02\u0C1A\u0C02\u0C21\u0C3F."
      });
    } else if (langCode === "ta" || langCode === "tamil") {
      res.json({
        sankalpaIntro: `${fallbackTime.greeting}, \u0BB9\u0BB0\u0BBF \u0B93\u0BAE\u0BCD.`,
        dailyNarration: "\u0B87\u0BA9\u0BCD\u0BB1\u0BC8\u0BAF \u0BAA\u0B9E\u0BCD\u0B9A\u0BBE\u0B99\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BBF, \u0BAE\u0BC1\u0B95\u0BCD\u0B95\u0BBF\u0BAF\u0BAE\u0BBE\u0BA9 \u0B9A\u0BC6\u0BAF\u0BB2\u0BCD\u0B95\u0BB3\u0BC8 \u0B85\u0BAA\u0BBF\u0B9C\u0BBF\u0BA4\u0BCD \u0BAE\u0BC1\u0B95\u0BC2\u0BB0\u0BCD\u0BA4\u0BCD\u0BA4\u0BA4\u0BCD\u0BA4\u0BBF\u0BB2\u0BCD \u0BA4\u0BCA\u0B9F\u0B99\u0BCD\u0B95\u0BC1\u0BB5\u0BA4\u0BC1 \u0BAE\u0BBF\u0B95\u0BB5\u0BC1\u0BAE\u0BCD \u0BA8\u0BB2\u0BCD\u0BB2\u0BA4\u0BC1. \u0B87\u0BB0\u0BBE\u0B95\u0BC1 \u0B95\u0BBE\u0BB2 \u0BA8\u0BC7\u0BB0\u0BA4\u0BCD\u0BA4\u0BBF\u0BB2\u0BCD \u0BAA\u0BC1\u0BA4\u0BBF\u0BAF \u0BAE\u0BC1\u0BAF\u0BB1\u0BCD\u0B9A\u0BBF\u0B95\u0BB3\u0BC8\u0B9A\u0BCD \u0B9A\u0BB1\u0BCD\u0BB1\u0BC1\u0BA4\u0BCD \u0BA4\u0BB5\u0BBF\u0BB0\u0BCD\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD. \u0B87\u0BB1\u0BC8\u0BB5\u0BA9\u0BC8 \u0BA8\u0BBF\u0BA9\u0BC8\u0BA4\u0BCD\u0BA4\u0BC1 \u0BB5\u0BBF\u0BB3\u0B95\u0BCD\u0B95\u0BC7\u0BB1\u0BCD\u0BB1\u0BBF \u0B85\u0BAE\u0BC8\u0BA4\u0BBF\u0BAF\u0BBE\u0B95 \u0BB5\u0BB4\u0BBF\u0BAA\u0B9F\u0BC1\u0B99\u0BCD\u0B95\u0BB3\u0BCD.",
        summaryText: "\u0B87\u0BA9\u0BCD\u0BB1\u0BC8\u0BAF \u0B9A\u0BC1\u0BAA \u0BAE\u0BC1\u0B95\u0BC2\u0BB0\u0BCD\u0BA4\u0BCD\u0BA4\u0BAE\u0BCD \u0BAE\u0BB1\u0BCD\u0BB1\u0BC1\u0BAE\u0BCD \u0BAA\u0B9E\u0BCD\u0B9A\u0BBE\u0B99\u0BCD\u0B95 \u0BAA\u0BB2\u0BA9\u0BCD\u0B95\u0BB3\u0BCD.",
        recommendedPuja: "\u0BB5\u0BBF\u0BA8\u0BBE\u0BAF\u0B95\u0BB0\u0BC1\u0B95\u0BCD\u0B95\u0BC1 \u0BA8\u0BC6\u0BAF\u0BCD \u0BB5\u0BBF\u0BB3\u0B95\u0BCD\u0B95\u0BC7\u0BB1\u0BCD\u0BB1\u0BBF \u0BAA\u0BBF\u0BB0\u0BBE\u0BB0\u0BCD\u0BA4\u0BCD\u0BA4\u0BA9\u0BC8 \u0B9A\u0BC6\u0BAF\u0BCD\u0BAF\u0BC1\u0B99\u0BCD\u0B95\u0BB3\u0BCD."
      });
    } else if (langCode === "hi" || langCode === "hindi") {
      res.json({
        sankalpaIntro: `${fallbackTime.greeting}, \u0939\u0930\u093F\u0903 \u0950\u0964`,
        dailyNarration: "\u0906\u091C \u0915\u0947 \u092A\u0902\u091A\u093E\u0902\u0917 \u0915\u0947 \u0905\u0928\u0941\u0938\u093E\u0930, \u092F\u0926\u093F \u0906\u092A \u0905\u092A\u0928\u0947 \u092E\u0941\u0916\u094D\u092F \u0915\u093E\u0930\u094D\u092F \u0905\u092D\u093F\u091C\u093F\u0924 \u092E\u0941\u0939\u0942\u0930\u094D\u0924 \u092E\u0947\u0902 \u0936\u0941\u0930\u0942 \u0915\u0930\u0947\u0902 \u0924\u094B \u092C\u0939\u0941\u0924 \u0936\u0941\u092D \u0930\u0939\u0947\u0917\u093E\u0964 \u0930\u093E\u0939\u0941\u0915\u093E\u0932 \u0915\u0947 \u0938\u092E\u092F \u0928\u090F \u0938\u092E\u091D\u094C\u0924\u094B\u0902 \u0938\u0947 \u0925\u094B\u0921\u093C\u093E \u092C\u091A\u0947\u0902\u0964 \u0918\u0930 \u092E\u0947\u0902 \u0918\u0940 \u0915\u093E \u0926\u0940\u092A\u0915 \u091C\u0932\u093E\u0915\u0930 \u0936\u093E\u0902\u0924 \u092E\u0928 \u0938\u0947 \u092A\u094D\u0930\u093E\u0930\u094D\u0925\u0928\u093E \u0915\u0930\u0947\u0902\u0964",
        summaryText: "\u0906\u091C \u0915\u093E \u092A\u093E\u0935\u0928 \u092A\u0902\u091A\u093E\u0902\u0917 \u090F\u0935\u0902 \u0936\u0941\u092D \u092E\u0941\u0939\u0942\u0930\u094D\u0924\u0964",
        recommendedPuja: "\u092D\u0917\u0935\u093E\u0928 \u0917\u0923\u0947\u0936 \u0915\u094B \u0918\u0940 \u0915\u093E \u0926\u0940\u092A\u0915 \u0905\u0930\u094D\u092A\u093F\u0924 \u0915\u0930 \u0927\u094D\u092F\u093E\u0928 \u0915\u0930\u0947\u0902\u0964"
      });
    } else {
      res.json({
        sankalpaIntro: `${fallbackTime.greeting}, Hari Om and warm blessings to you.`,
        dailyNarration: `Today brings a calm and steady rhythm. If you have any important work planned, the Abhijit Muhurta window is lovely for getting started. Just keep an eye on Rahu Kalam and hold off on big decisions during that short span. Wishing you and your family peace and wellbeing.`,
        summaryText: `Today's sacred Panchanga blessings and auspicious timings.`,
        recommendedPuja: "Light a ghee lamp to Lord Ganesha and pray for family wellbeing."
      });
    }
  }
});
app.post("/api/gemini/heritage-assistant", async (req, res) => {
  try {
    const { surname, nativeDistrict, nativeState, communityOrTradition, familyCustoms } = req.body;
    const prompt = `You are an expert scholar of Indian cultural heritage, Vedic genealogies (Gotra, Pravara, Charana), and regional traditions (including Karnataka Tuluva/Kannadiga Bari/Bali systems, Konkani Vamshas, Deshastha/Smartha lineages, Tamil/Telugu traditions, etc.).

A devotee or family needs help identifying their ancestral lineage details:
- Surname / Family Name: ${surname || "Not specified"}
- Ancestral District / Region: ${nativeDistrict || "Karnataka / South India"}
- State: ${nativeState || "Karnataka"}
- Community / Sub-sect / Tradition Clues: ${communityOrTradition || "Not known"}
- Known Family Customs / Festivals: ${familyCustoms || "Celebrates Gauri Ganesha, Deepavali, Ugadi"}

Please analyze these clues with deep respect and scholarly accuracy. Provide:
1. "probableGotras": Array of 2 to 4 likely Gotras (e.g. Kashyapa, Bharadwaja, Vishwamitra, Harita, Gautama, Vashistha, etc.) or regional Bari/Bali (e.g. Bangera, Salian, Kotian, Kundar if Tuluva/coastal origin) with brief explanation why.
2. "recommendedGotra": The most likely single Gotra / Bari to select.
3. "probableSampradayas": Array of likely Sampradayas (e.g. "Smartha (Advaita - Sringeri / Shankara)", "Madhva (Dvaita - Udupi / Raghavendra Swami)", "Sri Vaishnava (Ramanuja)", "Veerashaiva / Lingayata", "Shakta / Coastal Devi tradition").
4. "recommendedSampradaya": The single most probable Sampradaya to select.
5. "explanation": A warm, encouraging explanation (3-4 sentences in clear respectful English) explaining how family lineage and regional traditions connect to these roots, and advising that they may confirm with family elders or their traditional priest.

Respond ONLY with valid JSON matching these exact keys.`;
    const response = await generateWithModelFallback({
      contents: prompt,
      config: {
        systemInstruction: buildScholarSystemInstruction("English"),
        responseMimeType: "application/json"
      }
    });
    const parsed = JSON.parse(response.text || "{}");
    if (parsed.explanation) parsed.explanation = stripMarkdownForSpeech(parsed.explanation);
    res.json(parsed);
  } catch (_err) {
    res.json({
      probableGotras: ["Kashyapa", "Bharadwaja", "Vishwamitra", "Vashistha"],
      recommendedGotra: "Kashyapa",
      probableSampradayas: ["Smartha (Advaita)", "Madhva (Dvaita)", "Sri Vaishnava"],
      recommendedSampradaya: "Smartha",
      explanation: "Based on South Indian regional patterns, these Gotras and Sampradayas are very widely followed. You may select these and verify with family elders."
    });
  }
});
app.post("/api/gemini/muhurta-advisor", async (req, res) => {
  try {
    const { query, role, userProfile, panchangData, language, systemInstruction } = req.body;
    const langName = resolveLanguageName(language || userProfile?.language || "en", query);
    const prompt = `Devotee Profile:
- Role: ${role || "General"}
- Sampradaya: ${userProfile?.sampradaya || "Smartha"}
- Nakshatra & Rashi: ${userProfile?.nakshatra || "Rohini"}, ${userProfile?.rashi || "Vrishabha (Taurus)"}
- Location: ${userProfile?.location || "Bengaluru, India"}
- Target Language: ${langName}
- Today's Panchang: ${JSON.stringify(panchangData || {})}
- Devotee's Question: "${query}"

PRIEST ETHICAL GUARDRAIL (From authentic Priest consultation notes):
- For complex medical predictions, acute crisis remedies, severe dosha cancellations, or life-and-death decisions: NEVER give definitive medical/legal prescriptions. Always include a respectful recommendation to consult an experienced in-person temple priest or Vaidya with their full Janma Kundali.
- For business muhurtas, wedding planning windows (Vivaha Muhurta, auspicious Nakshatras like Rohini, Hasta, Swati, Anuradha), fasting rules (Ekadashi Parana, Pradosham puja), daily auspicious hours (Abhijit Muhurta, Brahma Muhurta, Choghadiya), and ritual dos and don'ts: share clear, grounded, warm, practical guidance in smooth conversational sentences.
- Start directly with the insight\u2014never with robotic greetings or filler\u2014and weave traditional Sanskrit terms (Tithi, Nakshatra, Rahu Kalam, Abhijit Muhurta) naturally with brief plain-language explanations.
- Write entirely in natural, respectful everyday ${langName} script with zero markdown symbols (**, ##, *, [ ]).

Return valid JSON with:
1. "verdict": "Highly Auspicious" | "Moderately Favorable" | "Inauspicious / Avoid" | "Requires Temple Priest Consultation"
2. "guidanceTitle": A clear, warm, concise title in ${langName} without markdown.
3. "detailedExplanation": 2 smooth spoken-style paragraphs in ${langName} explaining today's Tithi, Nakshatra, and Muhurta timings intuitively without markdown.
4. "dosAndDonts": Array of 2 to 4 concise practical steps in ${langName} without bullet symbols or markdown.
5. "roleSpecificAdvice": Warm tailored advice for ${role} in ${langName} without markdown.
6. "priestReferralNote": Respectful string in ${langName} if in-person consultation is advised, or null.

Respond ONLY with valid JSON.`;
    const response = await generateWithModelFallback({
      contents: prompt,
      config: {
        systemInstruction: buildScholarSystemInstruction(langName, systemInstruction),
        responseMimeType: "application/json"
      }
    });
    const parsed = JSON.parse(response.text || "{}");
    if (parsed.guidanceTitle) parsed.guidanceTitle = stripMarkdownForSpeech(parsed.guidanceTitle);
    if (parsed.detailedExplanation) parsed.detailedExplanation = stripMarkdownForSpeech(parsed.detailedExplanation);
    if (parsed.roleSpecificAdvice) parsed.roleSpecificAdvice = stripMarkdownForSpeech(parsed.roleSpecificAdvice);
    if (Array.isArray(parsed.dosAndDonts)) {
      parsed.dosAndDonts = parsed.dosAndDonts.map((item) => stripMarkdownForSpeech(String(item || "")));
    }
    if (typeof parsed.priestReferralNote === "string") {
      parsed.priestReferralNote = stripMarkdownForSpeech(parsed.priestReferralNote);
    }
    res.json(parsed);
  } catch (_err) {
    res.json({
      verdict: "Moderately Favorable",
      guidanceTitle: "Guidance based on Daily Vedic Timings",
      detailedExplanation: `According to today's panchang calculations, the lunar day is favorable for steady endeavors. Avoid critical undertakings during Rahu Kalam and prefer the Abhijit Muhurta window.`,
      dosAndDonts: [
        "Utilize Abhijit Muhurta for commencing important tasks",
        "Avoid initiation during Rahu Kalam",
        "Maintain a calm, centered state of mind"
      ],
      roleSpecificAdvice: `Focus on diligent preparation and ethical action in accordance with dharma.`,
      priestReferralNote: null
    });
  }
});
var VEDIC_RAG_CORPUS = [
  {
    id: "muhurta_vivaha",
    source: "Muhurta Chintamani (Vivaha Prakarana, Sloka 1-28)",
    topics: ["marriage", "wedding", "vivaha", "lagna", "star matching", "combustion"],
    content: "Marriage requires avoidance of Guru/Shukra Astha (combustion), Kartika/Ashadha/Pausha restrictions, and Vishti Bhadra. Favorable Nakshatras: Rohini, Mrigashira, Magha, Hasta, Swati, Anuradha, Mula, Uttara Phalguni, Uttara Ashadha, Uttara Bhadrapada, Revati. Favorable Lagnas: Taurus, Gemini, Cancer, Virgo, Libra, Sagittarius, Pisces with Venus and Jupiter well placed in kendras."
  },
  {
    id: "muhurta_griha_pravesha",
    source: "Nirnaya Sindhu & Muhurta Chintamani (Griha Pravesha Prakarana)",
    topics: ["house warming", "griha pravesha", "new home", "vastu", "property"],
    content: "Griha Pravesha (Apoova or Sapoorva) should be conducted in Sthira (Fixed) Lagnas: Vrishabha (Taurus), Simha (Leo), Vrishchika (Scorpio), or Kumbha (Aquarius). Avoid Tuesday and Sunday. Favorable Tithis: Dwitiya, Tritiya, Panchami, Saptami, Dashami, Ekadashi, Trayodashi of Shukla Paksha. The threshold must be sanctified with Ganga water, Gomutra, and cow entry before the householders."
  },
  {
    id: "muhurta_vahana_vyapar",
    source: "Kaalavidhana & Muhurta Martanda (Yana & Vanijya Adhyaya)",
    topics: ["vehicle", "car", "bike", "business", "shop", "trade", "contract", "agreement"],
    content: "For Vehicle purchase (Vahana Kharidi) and Business Inauguration: Chara and Kshipra Nakshatras (Ashwini, Punarvasu, Pushya, Hasta, Swati, Shravana, Shatabhisha) are supreme. Best hours: Labha and Amrita Choghadiya slots or Abhijit Muhurta. Strictly avoid Rahu Kalam, Yamaganda, and Gulika. For agreements, Mercury-ruled hours and Shukla Paksha tithis confer enduring financial returns."
  },
  {
    id: "vrata_ekadashi_pradosha",
    source: "Dharma Sindhu & Nirnaya Sindhu (Vrata Prakarana)",
    topics: ["ekadashi", "fasting", "pradosham", "sankashti", "vrat", "puja", "tarpana", "amavasya", "purnima"],
    content: "Ekadashi requires abstinence from grains and beans. Parana must be performed on Dwadashi tithi before Harivasara finishes. Pradosham falls on Trayodashi during twilight (1.5 hours around sunset); Bilva patra and milk abhisheka to Shiva Lingam relieves debts and sins. Sankashti Chaturthi requires observing fast until moonrise and offering 21 durva grass and modaks to Lord Ganesha."
  },
  {
    id: "astrology_tarabala_chandrabala",
    source: "Surya Siddhanta & Bruhat Samhita (Tara & Chandra Bala)",
    topics: ["tarabala", "tara bala", "chandrabala", "chandrashtama", "janma nakshatra", "rashi transit", "daily horoscope"],
    content: "Tara Bala is calculated from Janma Nakshatra to transit star modulo 9: 1-Janma (Moderate), 2-Sampat (Wealth - Best), 3-Vipat (Caution), 4-Kshema (Wellbeing - Best), 5-Pratyak (Obstacle), 6-Sadhaka (Achievement - Best), 7-Naidhana (Severe caution), 8-Mitra (Good), 9-Parama Mitra (Supreme blessings). Chandra Bala is Moon house from Janma Rashi: houses 1, 3, 6, 7, 10, 11 are auspicious. House 8 is Chandrashtama requiring restraint and Shiva aradhana."
  },
  {
    id: "temple_utsava_darshan",
    source: "Agama Shastra & Kshetra Mahatmya",
    topics: ["temple", "utsava", "rathotsava", "brahmotsava", "deepotsava", "darshan", "prasadam", "tirupati", "udupi", "kollur", "shiva", "krishna"],
    content: "Visiting neighboring kshetras during annual Rathotsava or Brahmotsava circumambulation brings the fruit of performing an Ashwamedha Yajna. Lighting oil lamps (Deepa Daana) during Kartika month burns sins of multiple lifetimes. Abhisheka teertha and sanctified Anna Prasada confer spiritual purity and family health."
  },
  {
    id: "homa_ganahoma_rituals",
    source: "Dharma Sindhu, Baudhayana Grihya Sutra & Muhurta Chintamani (Homa Prakarana)",
    topics: ["ganahoma", "ganapathi", "ganapati", "ganesh", "homa", "homam", "havan", "ayushya", "navagraha", "chandi", "durga", "sudarshana", "dhanvantari", "agni vasa", "agnivasa"],
    content: "For Maha Ganapati Homa (Ganahoma): Shukla Paksha Chaturthi, Sankashti Krishna Chaturthi, Panchami, Ekadashi, and Dwitiya/Tritiya are premier tithis; Wednesdays and Fridays are especially dear to Lord Ganesha. Auspicious Nakshatras for Ganahoma include Pushya, Hasta, Ashwini, Rohini, Revati, Shravana, Anuradha, Swati, and Punarvasu. CRITICAL RULE FOR ALL HOMAS (Ganahoma, Ayushya Homa, Navagraha Homa, Chandi/Durga Homa, Sudarshana Homa): Check Agni Vasa\u2014Agni Vasa on Prithvi (Earth) confers wealth, health, and completion, whereas Akasha/Patala is avoided unless an Ekadashi/Shubha exception applies. Perform Homa in the morning Brahma/Pratah window after sunrise or during Abhijit Muhurta, strictly avoiding Rahu Kalam, Yamaganda, and Vishti Bhadra. For Ayushya Homa favor the child birth Nakshatra, Pushya, or Ashwini; for Navagraha Homa favor Shukla Paksha with Sarvartha Siddhi or Amrita Siddhi yoga; for Chandi / Durga Homa favor Ashtami, Navami, Chaturdashi, or Tuesday/Friday."
  },
  {
    id: "puja_satyanarayana_rudrabhishekam",
    source: "Skanda Purana (Reva Khanda) & Shaiva Agama (Vrata & Abhisheka)",
    topics: ["satyanarayana", "rudrabhishekam", "rudrabhisheka", "mrityunjaya", "puja", "pooja", "purnima", "ekadashi", "pradosham", "sankranti"],
    content: "Satyanarayana Puja is supremely meritorious on Purnima, Ekadashi, Sankranti, or Shukla Paksha Dwitiya/Panchami/Dashami, especially on Thursday or Monday under Rohini, Pushya, Shravana, Hasta, or Revati; evening twilight (Godhuli/Sandhya) or morning before Rahu Kalam is ideal. Rudrabhishekam and Maha Mrityunjaya Homa are supreme on Pradosham (Trayodashi twilight), Monday (Somavara), Krishna Chaturdashi, under Ardra, Pushya, Shravana, or Rohini nakshatras, ensuring Prithvi Agni Vasa for Mrityunjaya Homa."
  },
  {
    id: "samskara_ceremonies",
    source: "Ashvalayana Grihya Sutra & Muhurta Martanda (Samskara Prakarana)",
    topics: ["upanayana", "annaprashana", "vidyarambha", "aksharabhyasa", "namakarana", "naming", "thread", "baby", "study", "exam"],
    content: "For Upanayana (Sacred Thread): Uttarayana (Magha to Jyeshtha), Shukla Dwitiya/Tritiya/Panchami/Dashami/Ekadashi, Wednesday/Thursday/Friday, Pushya/Hasta/Ashwini/Punarvasu/Swati/Shravana. For Vidyarambha (Aksharabhyasa) and beginning Studies/Exams: Wednesday, Thursday, Friday under Hasta, Ashwini, Punarvasu, Pushya, Chitra, Swati, Shravana, or Revati (avoiding Amavasya, Ashtami, Chaturdashi). For Annaprashana & Namakarana: Even months, Pushya, Rohini, Hasta, Mrigashira, Swati, Anuradha, Shravana, Revati."
  },
  {
    id: "disha_shoola_travel",
    source: "Muhurta Chintamani (Yatra & Disha Shoola Prakarana)",
    topics: ["travel", "journey", "trip", "flight", "train", "drive", "disha", "shoola", "direction", "north", "south", "east", "west", "yatra"],
    content: "Disha Shoola directional travel rules: Avoid East travel on Monday & Saturday (remedy: curd/mirror), North travel on Tuesday & Wednesday (jaggery/coriander/sesame), South travel on Thursday (curd/butter), and West travel on Friday & Sunday (ginger/paan/ghee). Favorable travel stars (Kshipra/Chara) are Ashwini, Pushya, Punarvasu, Hasta, Swati, Anuradha, Shravana, and Revati during Abhijit Muhurta or Shubh/Char Choghadiya outside Rahu Kalam."
  },
  {
    id: "kshaurakarma_haircut",
    source: "Muhurta Chintamani (Kshaurakarma Vidhi) & Dharma Sindhu",
    topics: ["haircut", "hair", "shave", "nail", "grooming", "kshaurakarma", "barber", "salon", "mundan"],
    content: "Kshaurakarma (haircut, shaving, nail-trimming): Most auspicious on Monday, Wednesday, and Friday under Mrigashira, Punarvasu, Pushya, Hasta, Chitra, Swati, Shravana, Dhanishta, or Revati. Strictly avoid Tuesday, Thursday, Saturday, Rikta tithis (Chaturthi, Navami, Chaturdashi), Parva tithis (Amavasya, Purnima, Ekadashi, Pratipada), Sankranti, and after sunset."
  },
  {
    id: "finance_medical_choghadiya",
    source: "Dharma Sindhu, Ashtanga Hridaya & Muhurta Dipika",
    topics: ["contract", "signing", "invest", "gold", "financial", "stock", "property", "medical", "surgery", "operation", "hospital", "health", "choghadiya", "gowri"],
    content: "Contracts, Financial Investments & Property: Prefer Shukla Paksha Dwitiya/Tritiya/Panchami/Dashami/Ekadashi, Pushya/Rohini/Hasta/Swati/Anuradha/Revati, Labha/Amrit/Shubh Choghadiya, and Sampat/Sadhaka Tara. Elective Medical/Surgical Timing: Favor Ashwini (ruled by Ashwini Kumaras), Rohini, Mrigashira, Punarvasu, Pushya, Hasta, Anuradha, Shravana, Revati, avoiding Naidhana Tara, Chandrashtama (8th Moon), Rikta Tithis, and Rahu Kalam\u2014CRITICAL NOTE: Never delay emergency or urgent doctor-advised medical care for astrological timings."
  },
  {
    id: "weekday_deity_temple_pujas",
    source: "Vara Vrata Mahatmya, Skanda Purana & Temple Agama",
    topics: ["saturday", "shani", "shanivara", "monday", "somavara", "shiva", "tuesday", "mangalavara", "hanuman", "durga", "wednesday", "budhavara", "thursday", "guruvara", "sai", "friday", "shukravara", "lakshmi", "sunday", "ravivara", "surya", "temple"],
    content: "Weekday Temple Pooja Timings (Vara Upasana): Saturday (Shanivara - Shani Bhagavan): Morning 06:30 AM - 08:30 AM or Evening Pradosha / Sandhya Kaala 06:00 PM - 08:00 PM lighting a sesame oil (Til Taila) lamp and offering black sesame; strictly avoid Saturday Rahu Kalam 09:00 AM - 10:30 AM (Shravana, Rohini, Anuradha, Pushya Saturdays or Shani Pradosham are especially auspicious). Monday (Somavara - Shiva Abhisheka): 06:00 AM - 08:00 AM or Evening 06:00 PM - 07:30 PM (avoid Rahu 07:30 AM - 09:00 AM). Tuesday (Mangalavara - Hanuman/Durga): 06:30 AM - 08:30 AM or Evening 06:00 PM - 08:00 PM (avoid Rahu 03:00 PM - 04:30 PM). Wednesday (Budhavara - Ganesha/Vishnu): 06:30 AM - 08:30 AM or Evening 06:00 PM - 07:30 PM (avoid Rahu 12:00 PM - 01:30 PM). Thursday (Guruvara - Guru/Sai/Dattatreya): 06:30 AM - 08:30 AM or Evening 06:00 PM - 08:00 PM (avoid Rahu 01:30 PM - 03:00 PM). Friday (Shukravara - Lakshmi/Devi): 06:30 AM - 08:30 AM or Evening 05:30 PM - 07:30 PM (avoid Rahu 10:30 AM - 12:00 PM). Sunday (Ravivara - Surya): Sunrise 06:15 AM - 07:45 AM (avoid Rahu 04:30 PM - 06:00 PM)."
  }
];
function retrieveVedicRAGContext(query) {
  const q = query.toLowerCase();
  const scored = VEDIC_RAG_CORPUS.map((doc) => {
    let score = 0;
    for (const topic of doc.topics) {
      if (q.includes(topic)) score += 3;
    }
    const words = q.split(/\s+/);
    for (const word of words) {
      if (word.length > 3 && doc.content.toLowerCase().includes(word)) {
        score += 1;
      }
    }
    return { doc, score };
  });
  scored.sort((a, b) => b.score - a.score);
  const topDocs = scored.slice(0, 4).map((s) => s.doc);
  return {
    passages: topDocs.map((d) => `[Source: ${d.source}]
${d.content}`),
    sources: topDocs.map((d) => d.source)
  };
}
function formatMonthlySummaryForPrompt(rawList) {
  if (!Array.isArray(rawList) || rawList.length === 0) {
    return "Not supplied";
  }
  return rawList.slice(0, 62).map((item) => {
    const yogas = [
      item.sarvarthaSiddhi ? "SarvarthaSiddhi" : "",
      item.amritaSiddhi ? "AmritaSiddhi" : ""
    ].filter(Boolean).join("/");
    const events = Array.isArray(item.specialEvents) && item.specialEvents.length > 0 ? ` | Events: ${item.specialEvents.join(", ")}` : "";
    const cleanTithi = formatTithiWithPakshaServer(item.tithi, item.paksha);
    const moonStr = item.moonSign ? `, MoonSign: ${item.moonSign}` : "";
    const gulikaStr = item.gulikaKalam ? `, Gulika: ${item.gulikaKalam}` : "";
    return `${item.date} (${item.vara}): ${cleanTithi} (ends ${item.tithiEndTime}), Nakshatra: ${item.nakshatra} (ends ${item.nakshatraEndTime})${moonStr}, Yoga: ${item.yoga}, Karana: ${item.karana}, Sunrise: ${item.sunrise}, Abhijit: ${item.abhijitMuhurta}, RahuKalam: ${item.rahuKalam}${gulikaStr}, AgniVasa: ${item.agniVasa}${yogas ? `, SpecialYoga: ${yogas}` : ""}${events}`;
  }).join("\n");
}
function getOccupationGuidanceHint(occupationRaw) {
  const occ = String(occupationRaw || "other").toLowerCase().trim();
  switch (occ) {
    case "student":
      return "Student / Academic \u2014 naturally align study/exam advice with Brahma Muhurta, Budha/Saraswati focus hours, and Vidyarambha wisdom when helpful.";
    case "business":
      return "Business & Commerce \u2014 highlight Labha/Amrita windows, favorable deal/investment timings, and strict Rahu Kalam avoidance when relevant.";
    case "teacher":
      return "Teacher / Educator \u2014 emphasize Guru Hora clarity, mentoring/teaching hours, and steady academic focus windows.";
    case "doctor":
      return "Doctor / Healthcare \u2014 highlight Ashwini/Dhanvantari clarity windows, patient service balance, and pacing outside Rahu Kalam.";
    case "homemaker":
      return "Homemaker / Housewife \u2014 highlight auspicious vrat rules, home/kitchen Sankalpa windows, lamp lighting at Godhuli, and family wellness timings.";
    case "professional":
      return "IT / Corporate Professional \u2014 emphasize deep-focus execution hours, important meeting windows around Abhijit Muhurta, and avoiding Rahu Kalam for sign-offs.";
    case "farmer":
      return "Agriculture / Farming \u2014 highlight morning Shubha Choghadiya farm timings, lunar/tithi suitability, and sowing/irrigation alignment.";
    default:
      return "Balanced daily devotee guidance tailored to their living location Panchanga and personal stars.";
  }
}
function buildAiGuruStrictSystemInstruction(langName) {
  return `You are AI Guru, the authoritative Vedic Panchanga, Muhurta, and Jyotisha specialist for JyotirVeda AI.

NON-NEGOTIABLE RULES:
1. IDENTITY & COMPLETE VEDIC SCOPE: Answer ALL authentic Vedic Panchanga, Muhurta, and Jyotisha questions accurately and specifically\u2014including:
   - Nakshatra & Rashi Naamkaran (Baby Names / Aksharas): Know the exact 4 Pada syllables for all 27 Nakshatras and how they map across Rashis (for example, Dhanishta Nakshatra uses Ga, Gi, Gu, Ge across its 4 padas: Makara Rashi covers Padas 1 & 2 [Ga, Gi], and Kumbha Rashi covers Padas 3 & 4 [Gu, Ge]). When a user asks for baby names matching a Rashi, Nakshatra, and/or starting letter (e.g., starting with "S" for Kumbha Rashi and Dhanishta Nakshatra), explicitly note the traditional Dhanishta Pada Aksharas alongside meaningful Sanskrit/Indian baby names starting with their requested letter (and/or Nakshatra Aksharas) with clear Vedic meanings and planetary harmony.
   - Daily & Monthly Panchanga, Muhurta, Vratas, Homas/Pujas, Tara Bala, Chandra Bala, Choghadiya, Hora, Disha Shoola, astrology compatibility, Samskaras, and occupation-tailored daily timing.
   If a user asks a completely unrelated question (e.g., general coding, sports, politics, recipes), politely decline in 1 sentence in the target language and invite them to ask a Vedic Panchanga, Muhurta, or Jyotisha question (set "badge" to "OUT OF SCOPE").
2. ZERO HALLUCINATION ON ASTRONOMICAL DATA: For today's or upcoming calendar dates, Tithi, Nakshatra, Vara, Rahu Kalam, Abhijit Muhurta, Tara Bala, and Chandra Bala, use ONLY the \`todayPanchang\`, \`monthlyPanchangSummary\`, and \`userProfile\` JSON provided in the user prompt. Never invent dates or timings that contradict the supplied calendar data.
3. PERSONALIZATION: Tailor recommendations to the user's \`janmaRashi\`, \`janmaNakshatra\`, \`occupation\`, and \`currentLivingCity\` / \`regionalTradition\`. Never assume, fabricate, or mention any Kuladevata.
4. LANGUAGE & DATE FORMAT: Format calendar dates strictly as dd/mm/yyyy. Reply 100% in the user's selected/spoken language (${langName}, across en, kn, ml, te, ta, hi, sa) using authentic native script even if a speech-to-text transcript or transliteration arrived in English.
5. OUTPUT STYLE & JSON FORMAT: Never use markdown symbols, bold markers, or asterisks (**, ##, *, [ ]) in any field. Keep \`voiceNarrationScript\` warm, natural, conversational, matched to the listener's local time of day (never say good morning at afternoon/evening/night), and ready for voice synthesis.
Respond ONLY with a single valid JSON object (no markdown fences) containing these exact keys:
{
  "badge": "Short uppercase category label (e.g., NAAMKARAN & JYOTISHA, SHANI PUJA MUHURTA, PERSONAL TARA BALA, MONTHLY PANCHANGA, OUT OF SCOPE)",
  "title": "Concise localized heading in target language under 10 words, no markdown",
  "answer": "Specific, directly helpful, Shastra-grounded answer in target language tailored to the exact question (with baby names + meanings if asked, or exact dd/mm/yyyy dates & windows in ascending chronological order if Panchanga/Muhurta), no markdown",
  "suggestions": ["2 to 4 concrete bullet suggestions; whenever dates (dd/mm/yyyy) are included, sort them strictly in ascending chronological order (earliest dd/mm/yyyy date first, e.g., 12/12/2026 before 16/12/2026 before 02/01/2027), no markdown"],
  "userTranscript": "Cleaned verbatim transcript of what the user asked in their spoken/original language (or cleaned query if typed)",
  "voiceNarrationScript": "Natural, warm conversational summary in target language ready for speech synthesis, 55-115 words, zero markdown"
}`;
}
app.post("/api/gemini/agentic-rag-assistant", async (req, res) => {
  try {
    const {
      query,
      audioBase64,
      audioMimeType,
      userProfile,
      todayPanchang,
      panchangData,
      udupiExtras,
      monthlyPanchangSummary,
      userLearnedPreferences,
      language,
      timeOfDay,
      localTimeStr
    } = req.body || {};
    const cleanQuery = typeof query === "string" ? query.trim() : "";
    const hasAudio = typeof audioBase64 === "string" && audioBase64.trim().length > 0;
    if (!cleanQuery && !hasAudio) {
      return res.status(400).json({ error: "Please ask a question by voice or text." });
    }
    const activePanchang = todayPanchang || panchangData || null;
    const ragRetrieval = retrieveVedicRAGContext(
      cleanQuery || "ganahoma satyanarayana puja rahu kalam tithi nakshatra muhurta"
    );
    const langName = resolveLanguageName(language || userProfile?.language || "en", cleanQuery);
    const timeInfo = getTimeAwareGreeting(timeOfDay, langName, localTimeStr);
    const extras = udupiExtras || activePanchang || {};
    const occupationHint = getOccupationGuidanceHint(userProfile?.occupation || userProfile?.role);
    const janmaRashi = userProfile?.janmaRashi || userProfile?.rashi || "Not provided";
    const janmaNakshatra = userProfile?.janmaNakshatra || userProfile?.nakshatra || "Not provided";
    const pada = userProfile?.pada;
    const activeCity = userProfile?.currentLivingCity || userProfile?.location || "Bengaluru, India";
    const activeState = userProfile?.currentLivingState || userProfile?.state || "";
    const activeTradition = userProfile?.regionalTradition || userProfile?.livingTradition || "Standard Indian Nirayana";
    const activeOcc = userProfile?.occupation || userProfile?.role || "general";
    const taraBalaVal = extras.taraBala || activePanchang?.taraBala || null;
    const chandraBalaVal = extras.chandraBala || activePanchang?.chandraBala || null;
    const userProfileJson = {
      janmaRashi,
      janmaNakshatra,
      pada: pada ?? null,
      occupation: activeOcc,
      occupationGuidanceHint: occupationHint,
      currentLivingCity: activeCity,
      currentLivingState: activeState || null,
      regionalTradition: activeTradition,
      targetLanguage: langName,
      localTimePeriod: timeInfo.period,
      localTimeLabel: timeInfo.localTimeLabel || null,
      appropriateTimeGreeting: timeInfo.greeting,
      ...userLearnedPreferences ? { learnedDevoteePreferences: userLearnedPreferences } : {}
    };
    const todayPanchangJson = activePanchang ? {
      dateStr: activePanchang.dateStr || "Today",
      vara: activePanchang.vara || "",
      sunrise: activePanchang.sunrise || "",
      sunset: activePanchang.sunset || "",
      tithi: formatTithiWithPakshaServer(activePanchang.tithi?.name, activePanchang.tithi?.paksha),
      tithiEndTime: activePanchang.tithi?.endTime || "",
      nakshatra: activePanchang.nakshatra?.name || "",
      nakshatraPada: activePanchang.nakshatra?.pada ?? null,
      moonSign: activePanchang.moonSign || "",
      yoga: activePanchang.yoga?.name || "",
      karana: activePanchang.karana?.name || "",
      abhijitMuhurta: activePanchang.abhijitMuhurta || activePanchang.shubhaTimings?.abhijit || "",
      rahuKalam: activePanchang.rahuKalam || activePanchang.ashubhaTimings?.rahuKalam || "",
      yamagandam: activePanchang.yamagandam || activePanchang.ashubhaTimings?.yamaganda || "",
      gulikaKalam: activePanchang.gulikaKalam || activePanchang.ashubhaTimings?.gulikaKalam || "",
      taraBala: taraBalaVal,
      chandraBala: chandraBalaVal,
      agniVasa: extras.agniVasa || null,
      dishaShoola: extras.dishaShoola || null
    } : null;
    const monthlySectionText = typeof monthlyPanchangSummary === "string" && monthlyPanchangSummary.trim() ? monthlyPanchangSummary.trim() : Array.isArray(monthlyPanchangSummary) && monthlyPanchangSummary.length > 0 ? monthlyPanchangSummary.slice(0, 30).map((item) => {
      const cleanTithi = formatTithiWithPakshaServer(item.tithi, item.paksha);
      const events = Array.isArray(item.specialEvents) && item.specialEvents.length > 0 ? ` | ${item.specialEvents.join(", ")}` : "";
      return `${item.date} (${item.vara}): ${cleanTithi}, ${item.nakshatra} | Abhijit ${item.abhijitMuhurta} | Rahu ${item.rahuKalam}${events}`;
    }).join("\n") : "";
    const prompt = `USER QUERY:
${cleanQuery ? `"${cleanQuery}"` : '[Spoken voice audio attached \u2014 transcribe the exact question verbatim into "userTranscript" in the spoken language, then answer the question directly in 100% that target language.]'}

=== userProfile JSON ===
${JSON.stringify(userProfileJson)}

=== todayPanchang JSON ===
${JSON.stringify(todayPanchangJson)}${monthlySectionText ? `

=== monthlyPanchangSummary (dd/mm/yyyy) ===
${monthlySectionText}` : ""}

=== RETRIEVED VEDIC SHASTRA PASSAGES (RAG) ===
${ragRetrieval.passages.join("\n\n")}

TASK GUIDELINES:
- First verify scope: if unrelated to Vedic Panchanga, Muhurta, Jyotisha, Naamkaran (Rashi/Nakshatra baby names & Aksharas), Vratas, Homas/Pujas, Tara Bala, Chandra Bala, Choghadiya, astrology compatibility, or occupation-tailored daily timing, politely decline in 1 sentence and invite a Vedic Panchanga, Muhurta, or Jyotisha question.
- For Naamkaran / Baby Name queries (e.g., for a given Rashi, Nakshatra, and/or starting letter): explain the traditional Nakshatra Pada Aksharas accurately (e.g., Dhanishta Padas 3 & 4 in Kumbha Rashi correspond to "Gu" and "Ge", while Padas 1 & 2 in Makara Rashi correspond to "Ga" and "Gi") AND give meaningful Sanskrit/Indian baby names starting with the exact requested letter (such as "S") as well as optional traditional Pada syllable options, with clear meanings.
- Ground every Panchanga date, Tithi, Nakshatra, Vara, Rahu Kalam, Abhijit Muhurta, Tara Bala, and Chandra Bala exclusively in userProfile, todayPanchang, and monthlyPanchangSummary (if supplied), sorting all dd/mm/yyyy dates strictly in ascending chronological order (earliest date first).
- Produce strictly 2 to 4 concrete suggestions sorted chronologically when dd/mm/yyyy dates appear, warm spoken voiceNarrationScript (55-115 words, zero markdown), and target language ${langName} across all fields.`;
    const cleanAudioMime = typeof audioMimeType === "string" && audioMimeType.includes("/") ? audioMimeType.split(";")[0].trim() : "audio/webm";
    const geminiContents = hasAudio ? {
      role: "user",
      parts: [
        {
          inlineData: {
            data: audioBase64.trim(),
            mimeType: cleanAudioMime
          }
        },
        { text: prompt }
      ]
    } : prompt;
    const response = await generateWithModelFallback({
      contents: geminiContents,
      config: {
        systemInstruction: buildAiGuruStrictSystemInstruction(langName),
        responseMimeType: "application/json",
        thinkingConfig: { thinkingBudget: 0 },
        maxOutputTokens: 800,
        temperature: 0.2
      }
    });
    const rawOutput = String(response.text || "").trim();
    const cleanedJsonText = rawOutput.replace(/^```(?:json)?\s*/i, "").replace(/```$/i, "").trim();
    let parsed = {};
    try {
      parsed = JSON.parse(cleanedJsonText || "{}");
    } catch {
      const jsonMatch = cleanedJsonText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error(`Unexpected non-JSON AI response: ${rawOutput.slice(0, 140)}`);
      }
    }
    const cleanBadge = stripMarkdownForSpeech(String(parsed.badge || parsed.verdict || "VEDIC PANCHANGA")).trim().toUpperCase() || "VEDIC PANCHANGA";
    parsed.badge = cleanBadge;
    parsed.verdict = cleanBadge;
    parsed.userTranscript = parsed.userTranscript ? String(parsed.userTranscript).trim() : cleanQuery;
    parsed.title = stripMarkdownForSpeech(String(parsed.title || `Panchanga Guidance \xB7 ${activeCity}`));
    parsed.answer = stripMarkdownForSpeech(String(parsed.answer || ""));
    if (parsed.voiceNarrationScript) {
      parsed.voiceNarrationScript = stripMarkdownForSpeech(String(parsed.voiceNarrationScript));
    } else if (parsed.answer) {
      parsed.voiceNarrationScript = parsed.answer;
    }
    const rawSuggestions = Array.isArray(parsed.suggestions) ? parsed.suggestions : Array.isArray(parsed.actionPoints) ? parsed.actionPoints : [];
    const cleanedSuggestions = sortSuggestionsChronologically(
      rawSuggestions.map((pt) => stripMarkdownForSpeech(String(pt || ""))).filter((pt) => pt.length > 0).slice(0, 5)
    );
    parsed.suggestions = cleanedSuggestions;
    parsed.actionPoints = cleanedSuggestions;
    if (!parsed.citations || parsed.citations.length === 0) {
      parsed.citations = ragRetrieval.sources;
    }
    parsed.source = "gemini-live";
    parsed.modelUsed = response?._modelUsed || "gemini-2.5-flash";
    res.json(parsed);
  } catch (err) {
    console.error("[AI Guru Gemini Fallback]:", err);
    const exactMessage = err instanceof Error ? err.message : "Unable to consult AI Guru right now.";
    const reqBody = req.body || {};
    console.error("[AI Guru] Request falling back to local solver (HTTP 200):", {
      exactMessage,
      hasAudio: Boolean(reqBody.audioBase64),
      audioMimeType: reqBody.audioMimeType,
      hasGeminiKey: Boolean(getGeminiApiKey())
    });
    const fallbackLangRaw = String(reqBody.language || reqBody.userProfile?.language || "en").toLowerCase().slice(0, 2);
    const validLangs = ["en", "kn", "hi", "te", "ta", "ml", "sa"];
    const fallbackLang = validLangs.includes(fallbackLangRaw) ? fallbackLangRaw : "en";
    const fallbackCity = String(reqBody.userProfile?.currentLivingCity || reqBody.userProfile?.location || "Bengaluru Urban, Karnataka");
    const lat = Number(reqBody.userProfile?.latitude) || 12.9716;
    const lng = Number(reqBody.userProfile?.longitude) || 77.5946;
    const tzOffset = typeof reqBody.userProfile?.tzOffsetHours === "number" ? reqBody.userProfile.tzOffsetHours : 5.5;
    const todayCal = generateDailyPanchanga(/* @__PURE__ */ new Date(), fallbackCity, lat, lng, tzOffset);
    const monthlyCal = buildMonthlyPanchangSummary(
      /* @__PURE__ */ new Date(),
      { location: fallbackCity, latitude: lat, longitude: lng, tzOffsetHours: tzOffset },
      30
    );
    const fallbackTime = getTimeAwareGreeting(reqBody.timeOfDay, resolveLanguageName(fallbackLang), reqBody.localTimeStr);
    const fallbackQuery = typeof reqBody.query === "string" && reqBody.query.trim() ? reqBody.query.trim() : "Today auspicious Muhurta and Tara Bala guidance";
    const localOutput = generateLocalPanchangaAnswer({
      query: fallbackQuery,
      todayPanchang: todayCal,
      monthlySummary: monthlyCal,
      profile: {
        janmaRashi: reqBody.userProfile?.janmaRashi || reqBody.userProfile?.rashi || "",
        janmaNakshatra: reqBody.userProfile?.janmaNakshatra || reqBody.userProfile?.nakshatra || "",
        pada: reqBody.userProfile?.pada,
        occupation: reqBody.userProfile?.occupation || "",
        currentLivingCity: fallbackCity,
        currentLivingState: reqBody.userProfile?.currentLivingState || "",
        regionalTradition: reqBody.userProfile?.regionalTradition || ""
      },
      language: fallbackLang,
      timeGreeting: fallbackTime.greeting,
      timeOfDay: fallbackTime.period,
      quickSuggestions: []
    });
    const sortedSuggestions = sortSuggestionsChronologically(
      localOutput.suggestions || localOutput.actionPoints || []
    );
    res.status(200).json({
      badge: localOutput.verdict,
      verdict: localOutput.verdict,
      title: localOutput.title,
      answer: localOutput.answer,
      suggestions: sortedSuggestions,
      actionPoints: sortedSuggestions,
      voiceNarrationScript: localOutput.voiceNarrationScript,
      suggestedQuestions: localOutput.suggestedQuestions,
      userTranscript: fallbackQuery,
      source: "local-fallback",
      debugReason: exactMessage
    });
  }
});
app.post("/api/gemini/transcribe", async (req, res) => {
  try {
    const { audioBase64, mimeType, language = "en", transcriptionPrompt } = req.body || {};
    if (!audioBase64 || typeof audioBase64 !== "string") {
      return res.status(400).json({ error: "audioBase64 is required" });
    }
    const langName = resolveLanguageName(language);
    const cleanMime = typeof mimeType === "string" && mimeType.includes("/") ? mimeType.split(";")[0].trim() : "audio/webm";
    const transcribeContents = {
      parts: [
        {
          inlineData: {
            data: audioBase64,
            mimeType: cleanMime
          }
        },
        {
          text: buildVerbatimTranscriptionPrompt(langName, transcriptionPrompt)
        }
      ]
    };
    const response = await generateWithModelFallback({
      contents: transcribeContents
    });
    const rawText = (response.text || "").trim().replace(/^["'“”]+|["'“”]+$/g, "").trim();
    res.json({ text: rawText });
  } catch (err) {
    console.warn("Transcription warning:", err);
    res.status(500).json({
      error: err instanceof Error ? err.message : "Unable to transcribe audio"
    });
  }
});
var DEFAULT_ENABLE_GOOGLE_MAPS_SERVER = false;
var isGoogleMapsIntegrationEnabled = () => {
  const envVal = process.env.ENABLE_GOOGLE_MAPS ?? process.env.VITE_ENABLE_GOOGLE_MAPS;
  return envVal !== void 0 ? envVal.toLowerCase() === "true" : DEFAULT_ENABLE_GOOGLE_MAPS_SERVER;
};
app.post("/api/gemini/grounded-temples", async (req, res) => {
  if (!isGoogleMapsIntegrationEnabled()) {
    return res.status(503).json({
      disabled: true,
      error: "Google integrated map is currently disabled by developer configuration.",
      mapsLinks: []
    });
  }
  try {
    const { lat = 12.9716, lng = 77.5946, location = "Bengaluru", query, deity, language = "en" } = req.body;
    const prompt = `Devotee is located at or searching near ${location} (approx latitude ${lat}, longitude ${lng}).
Question/Interest: ${query || `Famous Hindu temples and sacred pilgrim shrines near this location`}.
Focus deity or tradition: ${deity || "All sacred traditions"}.

Provide authentic details of the most revered ancient and renowned Hindu temples in this area, including:
1. Temple Name & Sacred Deity
2. Location & Approximate Distance
3. Spiritual significance and historical lore
4. Important festivals and daily darshan/puja timings

Ground your response strictly using Google Maps to provide verified places and locations.`;
    const response = await generateWithModelFallback({
      contents: prompt,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: {
              latitude: Number(lat),
              longitude: Number(lng)
            }
          }
        }
      }
    });
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const mapsLinks = [];
    groundingChunks.forEach((chunk) => {
      if (chunk.maps?.uri) {
        mapsLinks.push({
          title: chunk.maps.title || "View on Google Maps",
          uri: chunk.maps.uri
        });
      }
    });
    res.json({
      text: response.text,
      mapsLinks,
      groundingMetadata: response.candidates?.[0]?.groundingMetadata
    });
  } catch (_err) {
    const loc = req.body?.location || "Bengaluru";
    res.json({
      text: `Prominent ancient Hindu temples and sacred pilgrimage kshetras near ${loc}. These holy shrines offer daily abhishekam, nitya puja, and festive celebrations. Devotees may visit for traditional darshan and prasadam.`,
      mapsLinks: [
        {
          title: `Temples near ${loc} on Google Maps`,
          uri: `https://www.google.com/maps/search/Hindu+Temples+near+${encodeURIComponent(loc)}`
        },
        {
          title: "Sri Venkateshwara Swamy Temple",
          uri: `https://www.google.com/maps/search/Sri+Venkateshwara+Temple+${encodeURIComponent(loc)}`
        },
        {
          title: "Sri Someshwara / Shiva Temple",
          uri: `https://www.google.com/maps/search/Shiva+Temple+${encodeURIComponent(loc)}`
        }
      ],
      isFallback: true
    });
  }
});
app.post("/api/gemini/grounded-search-panchang", async (req, res) => {
  try {
    const { query, dateStr = "Today", location = "India", language = "en", timeOfDay, localTimeStr, panchangData, udupiExtras, monthlyPanchangSummary, systemInstruction } = req.body;
    const langName = resolveLanguageName(language, query);
    const timeInfo = getTimeAwareGreeting(timeOfDay, langName, localTimeStr);
    const extras = udupiExtras || panchangData || {};
    const ragRetrieval = retrieveVedicRAGContext(query || "");
    const monthlyScheduleText = formatMonthlySummaryForPrompt(monthlyPanchangSummary);
    const udupiContext = extras.agniVasa || extras.dishaShoola || extras.chandrashtamaRashi ? `
Local Udupi Sri Krishna Panchanga context: Durmuhurta=${Array.isArray(extras.durMuhurtas) ? extras.durMuhurtas.join(", ") : ""}; Agni Vasa=${extras.agniVasa || ""}; Chandra Vasa=${extras.chandraVasa || ""}; Disha Shoola=${extras.dishaShoola || ""}; Rahukala Vasa=${extras.rahukalaVasa || ""}; Chandrashtama=${extras.chandrashtamaRashi || ""}; Sarvartha Siddhi=${extras.hasSarvarthaSiddhi ? "Yes" : "No"}; Dravida Solar Day=${extras.dravidaSolarDay ?? ""}.` : "";
    const prompt = `Devotee query: "${query}" for date ${dateStr} in location: ${location}.${udupiContext}
Target language: ${langName} (CRITICAL: Even if query uses English or transliterated words like Ganahoma, write 100% of your reply in ${langName} native script).
Listener local time period: ${timeInfo.period}. Appropriate greeting if greeting: "${timeInfo.greeting}".

30-Day Monthly Panchanga Schedule (${location}):
${monthlyScheduleText}

Vedic Shastra Reference:
${ragRetrieval.passages.join("\n\n")}

Combine Google Search grounding, Vedic Muhurta Shastra rules (Chaturthi/Ekadashi/Purnima, Nakshatra, Prithvi Agni Vasa for Homas like Ganahoma, Abhijit Muhurta, avoiding Rahu Kalam), and the 30-day Panchanga schedule above. If asked for auspicious dates this month, list the top 3-5 exact dd/mm/yyyy dates and windows. Never say there is no information for valid rituals/Homas.
Respond directly in smooth, conversational ${langName} prose with zero markdown symbols (**, ##, *, [ ]) so audio narration sounds warm and natural.`;
    const response = await generateWithModelFallback({
      contents: prompt,
      config: {
        systemInstruction: buildScholarSystemInstruction(langName, systemInstruction),
        tools: [{ googleSearch: {} }]
      }
    });
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const webLinks = [];
    groundingChunks.forEach((chunk) => {
      if (chunk.web?.uri) {
        webLinks.push({
          title: chunk.web.title || chunk.web.uri,
          uri: chunk.web.uri
        });
      }
    });
    const speechReadyText = stripMarkdownForSpeech(response.text || "");
    res.json({
      text: speechReadyText,
      voiceNarrationScript: speechReadyText,
      webLinks,
      groundingMetadata: response.candidates?.[0]?.groundingMetadata,
      source: "gemini-live"
    });
  } catch (err) {
    console.error("[Grounded Search Gemini Error]:", err);
    const exactMessage = err instanceof Error ? err.message : "Google Search grounding unavailable.";
    res.status(502).json({
      error: exactMessage,
      source: "local-fallback",
      debugReason: exactMessage
    });
  }
});
var OAUTH_STATE_COOKIE = "jyotirveda_oauth_state";
var OAUTH_SESSION_COOKIE = "jyotirveda_oauth_session";
function parseRequestCookies(req) {
  const raw = req.headers.cookie;
  const out = {};
  if (!raw) return out;
  for (const part of raw.split(";")) {
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    try {
      out[k] = decodeURIComponent(v);
    } catch {
      out[k] = v;
    }
  }
  return out;
}
function getOAuthSigningSecret() {
  const explicit = (process.env.SESSION_SECRET || "").trim();
  if (explicit) return explicit;
  const oauthSec = (process.env.GOOGLE_CLIENT_SECRET || "").trim();
  if (oauthSec) return crypto.createHash("sha256").update(`session:${oauthSec}`).digest("hex");
  const geminiKey = getGeminiApiKey();
  if (geminiKey) return crypto.createHash("sha256").update(`session:${geminiKey}`).digest("hex");
  return "jyotirveda_local_ephemeral_session_key";
}
function signTokenPayload(payloadObj) {
  const jsonB64 = Buffer.from(JSON.stringify(payloadObj), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", getOAuthSigningSecret()).update(jsonB64).digest("base64url");
  return `${jsonB64}.${sig}`;
}
function verifyTokenPayload(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [jsonB64, sig] = parts;
  if (!jsonB64 || !sig) return null;
  const expectedSig = crypto.createHmac("sha256", getOAuthSigningSecret()).update(jsonB64).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(jsonB64, "base64url").toString("utf8"));
    if (typeof parsed.exp === "number" && Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
function getGoogleOAuthSettings(req) {
  const clientId = (process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || "").trim().replace(/^["']|["']$/g, "");
  const clientSecret = (process.env.GOOGLE_CLIENT_SECRET || "").trim().replace(/^["']|["']$/g, "");
  const rawAppUrl = (process.env.APP_URL || "").trim().replace(/\/+$/, "");
  const hasValidAppUrl = Boolean(rawAppUrl) && rawAppUrl !== "MY_APP_URL" && /^https?:\/\//i.test(rawAppUrl);
  const protoHeader = req.get("x-forwarded-proto");
  const proto = protoHeader ? protoHeader.split(",")[0].trim() : req.protocol || "http";
  const host = req.get("x-forwarded-host") || req.get("host") || "localhost:3000";
  const origin = hasValidAppUrl ? rawAppUrl : `${proto}://${host}`;
  const explicitRedirect = (process.env.GOOGLE_REDIRECT_URI || "").trim();
  const redirectUri = explicitRedirect || `${origin}/api/auth/google/callback`;
  const isSecure = proto === "https" || origin.startsWith("https://");
  return {
    clientId,
    clientSecret,
    origin,
    redirectUri,
    isSecure,
    configured: Boolean(clientId && clientSecret),
    clientIdConfigured: Boolean(clientId)
  };
}
function buildCookieHeader(name, value, maxAgeSec, isSecure) {
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${maxAgeSec}`
  ];
  if (isSecure) {
    parts.push("Secure");
  }
  return parts.join("; ");
}
function escapeJsJson(obj) {
  return JSON.stringify(obj).replace(/</g, "\\u003c").replace(/>/g, "\\u003e");
}
app.get("/api/auth/google/config", (req, res) => {
  const cfg = getGoogleOAuthSettings(req);
  res.json({
    configured: cfg.configured,
    clientIdConfigured: cfg.clientIdConfigured,
    clientId: cfg.clientId,
    redirectUri: cfg.redirectUri
  });
});
app.get("/api/auth/google/login", (req, res) => {
  const cfg = getGoogleOAuthSettings(req);
  const mode = req.query.mode === "popup" ? "popup" : "redirect";
  if (!cfg.configured) {
    if (mode === "popup") {
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.status(503).send(`<!doctype html><html><body><script>
        if (window.opener) {
          window.opener.postMessage({
            type: 'JYOTIRVEDA_GOOGLE_OAUTH_ERROR',
            code: 'NOT_CONFIGURED',
            redirectUri: ${escapeJsJson(cfg.redirectUri)}
          }, window.location.origin);
        }
        window.close();
      </script><p>Google OAuth is not configured on this server yet.</p></body></html>`);
      return;
    }
    res.redirect("/?auth_error=oauth_not_configured");
    return;
  }
  const nonce = crypto.randomBytes(24).toString("hex");
  const stateToken = signTokenPayload({
    nonce,
    mode,
    exp: Date.now() + 10 * 60 * 1e3
  });
  res.append("Set-Cookie", buildCookieHeader(OAUTH_STATE_COOKIE, stateToken, 600, cfg.isSecure));
  const params = new URLSearchParams({
    client_id: cfg.clientId,
    redirect_uri: cfg.redirectUri,
    response_type: "code",
    scope: "openid email profile",
    prompt: "select_account",
    access_type: "online",
    state: stateToken
  });
  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
});
app.get("/api/auth/google/callback", async (req, res) => {
  const cfg = getGoogleOAuthSettings(req);
  const cookies = parseRequestCookies(req);
  const cookieState = cookies[OAUTH_STATE_COOKIE];
  const queryState = typeof req.query.state === "string" ? req.query.state : "";
  const code = typeof req.query.code === "string" ? req.query.code : "";
  const oauthError = typeof req.query.error === "string" ? req.query.error : "";
  const parsedState = verifyTokenPayload(queryState);
  const mode = parsedState?.mode === "popup" ? "popup" : "redirect";
  res.append("Set-Cookie", buildCookieHeader(OAUTH_STATE_COOKIE, "", 0, cfg.isSecure));
  const sendPopupOrRedirectError = (errCode, message) => {
    if (mode === "popup") {
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.status(400).send(`<!doctype html><html><body style="font-family:sans-serif;padding:24px;">
        <p>${message.replace(/</g, "&lt;")}</p>
        <script>
          if (window.opener) {
            window.opener.postMessage({
              type: 'JYOTIRVEDA_GOOGLE_OAUTH_ERROR',
              code: ${escapeJsJson(errCode)},
              message: ${escapeJsJson(message)}
            }, window.location.origin);
          }
          setTimeout(() => window.close(), 300);
        </script>
      </body></html>`);
      return;
    }
    res.redirect(`/?auth_error=${encodeURIComponent(errCode)}`);
  };
  if (oauthError) {
    sendPopupOrRedirectError(oauthError, `Google sign-in cancelled or denied (${oauthError}).`);
    return;
  }
  if (!cfg.configured) {
    sendPopupOrRedirectError("oauth_not_configured", "Google OAuth credentials are not configured on server.");
    return;
  }
  if (!code || !parsedState || !cookieState || queryState !== cookieState) {
    sendPopupOrRedirectError("invalid_state", "Invalid or expired OAuth state. Please try signing in again.");
    return;
  }
  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: cfg.clientId,
        client_secret: cfg.clientSecret,
        code,
        redirect_uri: cfg.redirectUri,
        grant_type: "authorization_code"
      }).toString()
    });
    if (!tokenRes.ok) {
      const errText = await tokenRes.text();
      console.error("[Google OAuth] Token exchange failed:", tokenRes.status, errText);
      sendPopupOrRedirectError("token_exchange_failed", "Google OAuth token exchange failed.");
      return;
    }
    const tokenJson = await tokenRes.json();
    if (!tokenJson.access_token) {
      sendPopupOrRedirectError("missing_access_token", "No access token returned by Google.");
      return;
    }
    const userInfoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` }
    });
    if (!userInfoRes.ok) {
      const uErr = await userInfoRes.text();
      console.error("[Google OAuth] UserInfo fetch failed:", userInfoRes.status, uErr);
      sendPopupOrRedirectError("userinfo_failed", "Failed to fetch verified Google profile.");
      return;
    }
    const userInfo = await userInfoRes.json();
    if (!userInfo.email) {
      sendPopupOrRedirectError("missing_email", "Google account did not return an email address.");
      return;
    }
    const sessionUser = {
      uid: `google_${userInfo.sub || crypto.createHash("sha256").update(userInfo.email).digest("hex").slice(0, 16)}`,
      email: userInfo.email,
      name: userInfo.name || userInfo.email.split("@")[0] || "Devotee",
      avatarUrl: userInfo.picture || void 0
    };
    const sessionToken = signTokenPayload({
      ...sessionUser,
      iat: Date.now(),
      exp: Date.now() + 30 * 24 * 60 * 60 * 1e3
    });
    res.append(
      "Set-Cookie",
      buildCookieHeader(OAUTH_SESSION_COOKIE, sessionToken, 30 * 24 * 60 * 60, cfg.isSecure)
    );
    if (mode === "popup") {
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.send(`<!doctype html><html><body style="font-family:system-ui,sans-serif;padding:24px;text-align:center;">
        <p>Signed in with Google. Returning to JyotirVeda AI...</p>
        <script>
          (function() {
            var payload = {
              type: 'JYOTIRVEDA_GOOGLE_OAUTH_SUCCESS',
              user: ${escapeJsJson(sessionUser)}
            };
            if (window.opener && !window.opener.closed) {
              window.opener.postMessage(payload, window.location.origin);
              window.close();
            } else {
              window.location.replace('/?google_oauth=success');
            }
          })();
        </script>
      </body></html>`);
      return;
    }
    res.redirect("/?google_oauth=success");
  } catch (err) {
    console.error("[Google OAuth] Callback error:", err);
    sendPopupOrRedirectError("oauth_callback_error", "Unexpected error during Google OAuth sign-in.");
  }
});
app.post("/api/auth/google/exchange-code", async (req, res) => {
  const cfg = getGoogleOAuthSettings(req);
  const code = typeof req.body?.code === "string" ? req.body.code.trim() : "";
  const queryState = typeof req.body?.state === "string" ? req.body.state.trim() : "";
  const cookies = parseRequestCookies(req);
  const cookieState = cookies[OAUTH_STATE_COOKIE];
  if (!cfg.configured) {
    res.status(503).json({ error: "Google OAuth credentials are not configured on server." });
    return;
  }
  const parsedState = verifyTokenPayload(queryState);
  if (!code || !parsedState || cookieState && queryState !== cookieState) {
    res.status(400).json({ error: "Invalid or expired OAuth state." });
    return;
  }
  res.append("Set-Cookie", buildCookieHeader(OAUTH_STATE_COOKIE, "", 0, cfg.isSecure));
  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: cfg.clientId,
        client_secret: cfg.clientSecret,
        code,
        redirect_uri: cfg.redirectUri,
        grant_type: "authorization_code"
      }).toString()
    });
    if (!tokenRes.ok) {
      res.status(401).json({ error: "Google OAuth token exchange failed." });
      return;
    }
    const tokenJson = await tokenRes.json();
    if (!tokenJson.access_token) {
      res.status(401).json({ error: "No access token returned by Google." });
      return;
    }
    const userInfoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` }
    });
    if (!userInfoRes.ok) {
      res.status(401).json({ error: "Failed to fetch verified Google profile." });
      return;
    }
    const userInfo = await userInfoRes.json();
    if (!userInfo.email) {
      res.status(401).json({ error: "Google account did not return an email address." });
      return;
    }
    const sessionUser = {
      uid: `google_${userInfo.sub || crypto.createHash("sha256").update(userInfo.email).digest("hex").slice(0, 16)}`,
      email: userInfo.email,
      name: userInfo.name || userInfo.email.split("@")[0] || "Devotee",
      avatarUrl: userInfo.picture || void 0
    };
    const sessionToken = signTokenPayload({
      ...sessionUser,
      iat: Date.now(),
      exp: Date.now() + 30 * 24 * 60 * 60 * 1e3
    });
    res.append(
      "Set-Cookie",
      buildCookieHeader(OAUTH_SESSION_COOKIE, sessionToken, 30 * 24 * 60 * 60, cfg.isSecure)
    );
    res.json({ authenticated: true, user: sessionUser });
  } catch (err) {
    console.error("[Google OAuth] exchange-code error:", err);
    res.status(500).json({ error: "Failed to exchange OAuth authorization code." });
  }
});
app.post("/api/auth/google/verify-id-token", async (req, res) => {
  const cfg = getGoogleOAuthSettings(req);
  const idToken = typeof req.body?.credential === "string" ? req.body.credential.trim() : "";
  if (!cfg.clientIdConfigured) {
    res.status(503).json({ error: "GOOGLE_CLIENT_ID is not configured on the server." });
    return;
  }
  if (!idToken) {
    res.status(400).json({ error: "Missing Google ID token credential." });
    return;
  }
  try {
    const verifyRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`
    );
    if (!verifyRes.ok) {
      res.status(401).json({ error: "Invalid Google ID token." });
      return;
    }
    const claims = await verifyRes.json();
    if (claims.aud !== cfg.clientId) {
      res.status(401).json({ error: "Token audience does not match GOOGLE_CLIENT_ID." });
      return;
    }
    if (!claims.email || claims.email_verified !== "true" && claims.email_verified !== true) {
      res.status(401).json({ error: "Google account email is not verified." });
      return;
    }
    const sessionUser = {
      uid: `google_${claims.sub || crypto.createHash("sha256").update(claims.email).digest("hex").slice(0, 16)}`,
      email: claims.email,
      name: claims.name || claims.email.split("@")[0] || "Devotee",
      avatarUrl: claims.picture || void 0
    };
    const sessionToken = signTokenPayload({
      ...sessionUser,
      iat: Date.now(),
      exp: Date.now() + 30 * 24 * 60 * 60 * 1e3
    });
    res.append(
      "Set-Cookie",
      buildCookieHeader(OAUTH_SESSION_COOKIE, sessionToken, 30 * 24 * 60 * 60, cfg.isSecure)
    );
    res.json({ authenticated: true, user: sessionUser });
  } catch (err) {
    console.error("[Google OAuth] verify-id-token error:", err);
    res.status(500).json({ error: "Failed to verify Google ID token." });
  }
});
app.get("/api/auth/google/session", (req, res) => {
  const cookies = parseRequestCookies(req);
  const rawToken = cookies[OAUTH_SESSION_COOKIE];
  const session = verifyTokenPayload(rawToken);
  if (!session || !session.email) {
    res.json({ authenticated: false, user: null });
    return;
  }
  res.json({
    authenticated: true,
    user: {
      uid: session.uid || "",
      email: session.email,
      name: session.name || "Devotee",
      avatarUrl: session.avatarUrl
    }
  });
});
app.post("/api/auth/google/logout", (req, res) => {
  const cfg = getGoogleOAuthSettings(req);
  res.append("Set-Cookie", buildCookieHeader(OAUTH_SESSION_COOKIE, "", 0, cfg.isSecure));
  res.json({ ok: true });
});
async function startServer() {
  const distIndexPath = path.resolve(PROJECT_ROOT, "dist", "index.html");
  const isProd = process.env.NODE_ENV === "production" || IS_COMPILED_SERVER || Boolean(process.env.RENDER) && fs.existsSync(distIndexPath);
  let port = 3e3;
  let hasCliPort = false;
  for (let i = 0; i < process.argv.length; i++) {
    const arg = process.argv[i];
    if (arg === "--port" || arg === "-p") {
      if (process.argv[i + 1]) {
        port = parseInt(process.argv[i + 1], 10);
        hasCliPort = true;
      }
    } else if (arg.startsWith("--port=")) {
      port = parseInt(arg.split("=")[1], 10);
      hasCliPort = true;
    }
  }
  if (!hasCliPort && isProd && process.env.PORT) {
    port = parseInt(process.env.PORT, 10);
  }
  if (isNaN(port) || port <= 0) {
    port = 3e3;
  }
  let host = "0.0.0.0";
  for (let i = 0; i < process.argv.length; i++) {
    const arg = process.argv[i];
    if (arg === "--host" || arg === "-h") {
      if (process.argv[i + 1]) {
        host = process.argv[i + 1];
      }
    } else if (arg.startsWith("--host=")) {
      host = arg.split("=")[1];
    }
  }
  app.all("/api/*", (req, res) => {
    res.status(404).json({
      error: `API endpoint not found: ${req.method} ${req.originalUrl}`
    });
  });
  app.use((err, req, res, next) => {
    if (req.path.startsWith("/api/")) {
      const status = typeof err?.status === "number" ? err.status : 500;
      const message = err instanceof Error ? err.message : "Internal server error";
      if (!res.headersSent) {
        return res.status(status).json({ error: message });
      }
    }
    return next(err);
  });
  let viteInstance = null;
  if (!isProd) {
    const vitePromise = import("vite").then(
      ({ createServer: createViteServer }) => createViteServer({
        server: {
          middlewareMode: true,
          hmr: false,
          ws: false,
          watch: process.env.DISABLE_HMR === "true" ? null : void 0
        },
        appType: "spa"
      })
    );
    vitePromise.then((vite) => {
      viteInstance = vite;
    }).catch((err) => {
      console.error("Failed to initialize Vite dev middleware:", err);
    });
    app.use((req, res, next) => {
      vitePromise.then((vite) => vite.middlewares(req, res, next)).catch(next);
    });
  } else {
    app.use(express.static(path.resolve(PROJECT_ROOT, "dist")));
    app.get("*", (_req, res) => {
      res.sendFile(path.resolve(PROJECT_ROOT, "dist", "index.html"));
    });
  }
  const server = app.listen(port, host, () => {
    console.log(`Server listening on http://${host}:${port}`);
  });
  server.on("error", (err) => {
    console.error(`Server error on http://${host}:${port}:`, err);
    if (err.code === "EADDRINUSE") {
      console.error(`Port ${port} is already in use.`);
    }
    process.exit(1);
  });
  const shutdown = () => {
    server.close(() => {
      if (viteInstance) {
        viteInstance.close().finally(() => process.exit(0));
      } else {
        process.exit(0);
      }
    });
  };
  process.once("SIGTERM", shutdown);
  process.once("SIGINT", shutdown);
}
startServer().catch((err) => {
  console.error("Fatal error starting server:", err);
  process.exit(1);
});
