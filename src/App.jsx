import { useState, useCallback, useRef, useEffect } from "react";

// ╔══════════════════════════════════════════════════════════════╗
//  ▲MECH  —  The Workshop Intelligence Platform
//  "The Google + OS for Independent Mechanics in Africa"
//  Built by Business Hustle · hustleportal.online
//  Phase 1 MVP: Vehicle Intelligence + AI Diagnostics + Workshop OS
// ╚══════════════════════════════════════════════════════════════╝

// ── TOKENS ────────────────────────────────────────────────────
const T = {
  bg:"#06060a", surface:"#0c0c14", card:"#11111c", cardHi:"#161624",
  border:"#1c1c2e", border2:"#252540", border3:"#2e2e50",
  lime:"#b8f542", limeD:"#7aaa10", limeBg:"#b8f54210", limeBr:"#b8f54228",
  cyan:"#00d4ff", cyanBg:"#00d4ff0e",
  amber:"#ffb800", amberBg:"#ffb80012",
  red:"#ff4455", redBg:"#ff445510",
  purple:"#9d6fff", purpleBg:"#9d6fff10",
  green:"#22dd6e", greenBg:"#22dd6e10",
  text:"#eeeef8", muted:"#4a4a6a", muted2:"#7a7a9a", muted3:"#aaaacc",
};

// ── HELPERS ───────────────────────────────────────────────────
const genId = (p="") => p + Math.random().toString(36).slice(2,8).toUpperCase();
const today = () => new Date().toISOString().split("T")[0];
const fmtZAR = n => `R ${(+n||0).toLocaleString("en-ZA",{minimumFractionDigits:2})}`;
const fmtDate = d => d ? new Date(d+"T12:00:00").toLocaleDateString("en-ZA",{day:"numeric",month:"short",year:"numeric"}) : "—";
function useLS(k,i){const[v,sV]=useState(()=>{try{const s=localStorage.getItem(k);return s?JSON.parse(s):i;}catch{return i;}});const set=useCallback(x=>{const n=typeof x==="function"?x(v):x;sV(n);try{localStorage.setItem(k,JSON.stringify(n));}catch{}},[v]);return[v,set];}

// ── VEHICLE INTELLIGENCE DATABASE ─────────────────────────────
// Phase 1: 8 most common SA vehicles with DEEP profiles
const VEHICLE_DB = {
  "VW Polo 1.2 TSI": {
    make:"Volkswagen", model:"Polo 1.2 TSI", years:"2012–2017",
    engine:"1.2L TSI Turbocharged (CBZB)", power:"77kW / 175Nm",
    fuelType:"Petrol", gearbox:"5-speed manual / 7-speed DSG",
    oilSpec:"VW 504.00 / 507.00 — 5W-30 synthetic", oilCapacity:"3.6L (with filter)",
    coolant:"G12++ / G13 (pink/purple)",
    serviceInterval:{ minor:"15,000km or 1 year", major:"30,000km or 2 years" },
    majorServiceItems:["Oil & filter","Air filter","Pollen filter","Spark plugs (iridium)","DSG fluid (if DSG)","Brake fluid (every 2 years)"],
    timingType:"Timing CHAIN (not belt) — no scheduled replacement",
    commonProblems:[
      {prob:"Timing chain stretch / rattle on cold start",severity:"high",desc:"CBZB engines are notorious for timing chain wear. Listen for rattling first 10 seconds after cold start. Guides and tensioner fail. Full chain kit required.",cost:"R8,000–R15,000",urgency:"Do not ignore — engine damage risk"},
      {prob:"Turbo failure (wastegate rattle)",severity:"high",desc:"Turbo wastegate actuator fails causing boost overrun or limp mode. Rattle at 2,000–3,000rpm under load. OEM turbo expensive; quality aftermarket available.",cost:"R5,000–R12,000",urgency:"Causes limp mode and power loss"},
      {prob:"Coil pack / ignition misfires",severity:"medium",desc:"Coil packs fail causing P0301-P0304 misfires. Common after 60,000km. Replace all 4 at once when replacing one.",cost:"R1,800–R3,200 (set of 4)",urgency:"Rough idle, high fuel consumption"},
      {prob:"DSG (DQ200) mechatronic failure",severity:"high",desc:"7-speed dry clutch DSG notorious in SA stop-go traffic. Judder, jerking, fault codes 18009/18010. Mechatronic unit or full DSG rebuild needed.",cost:"R12,000–R35,000",urgency:"Progressive failure — replace DSG fluid first"},
      {prob:"PCV / catch can oil ingestion",severity:"medium",desc:"PCV valve failure causes oil vapour in intake. Carbon buildup on valves. Symptoms: rough idle, blue smoke, oil in intake. Walnut blast + PCV replacement.",cost:"R2,500–R5,000",urgency:"Service ASAP to prevent valve damage"},
      {prob:"HPFP (High Pressure Fuel Pump) failure",severity:"high",desc:"VWSA issued bulletin for HPFP failure under heat. Long crank, rough running. Check VIN for replacement program eligibility before charging customer.",cost:"R4,000–R8,000",urgency:"Check for active recall first — customer may qualify"},
    ],
    recalls:[
      {id:"SA-VW-2022-001",desc:"High Pressure Fuel Pump replacement program (2018–2022 build dates)",status:"Active — check VIN"},
      {id:"SA-VW-2019-003",desc:"DSG software update for judder and incorrect gear selection",status:"Active — free update at dealer"},
    ],
    torqueSpecs:{
      "Wheel bolts":"120 Nm",
      "Spark plugs":"25 Nm",
      "Sump drain plug":"25 Nm",
      "Cylinder head (stage 1)":"20 Nm",
      "Cylinder head (stage 2)":"+ 90°",
      "Cylinder head (stage 3)":"+ 90°",
      "Caliper carrier bolts":"70 Nm",
    },
    partsGuide:[
      {part:"Oil filter",oem:"WHT 006 510",aftermarket:["Bosch 0451103316","Mann HU711/51x","Mahle OC1060"],tipicalPrice:"R85–R140"},
      {part:"Air filter",oem:"6R0 129 620",aftermarket:["Bosch S0172","Mann C25114/1","K&N (performance)"],tipicalPrice:"R120–R220"},
      {part:"Spark plugs (4x)",oem:"NGK ILZKAR8H8SY",aftermarket:["NGK LKAR8AI-9","Bosch 0242240626"],tipicalPrice:"R400–R700 set"},
      {part:"Timing chain kit",oem:"Genuine VW 03C198229C",aftermarket:["INA kit (recommended)","Gates kit"],tipicalPrice:"R3,500–R6,000 (kit only)"},
    ],
    fluidGuide:{engine:"5W-30 VW504/507 full synthetic (e.g. Castrol Edge, Motul 8100)",coolant:"G12++ or G13 — NEVER mix types",brake:"DOT 4 — replace every 2 years regardless of mileage",DSG:"VW G052182A2 (factory fill) — replace every 60,000km"},
  },

  "Toyota Hilux 2.8 GD-6": {
    make:"Toyota", model:"Hilux 2.8 GD-6", years:"2016–present",
    engine:"2.8L 1GD-FTV Turbodiesel", power:"150kW / 500Nm",
    fuelType:"Diesel", gearbox:"6-speed manual / 6-speed auto",
    oilSpec:"Toyota 0W-30 or 5W-30 diesel (ACEA C3)", oilCapacity:"7.1L (with filter)",
    coolant:"Toyota Super Long Life Coolant (pink)",
    serviceInterval:{ minor:"10,000km or 6 months", major:"20,000km or 1 year" },
    majorServiceItems:["Oil & filter (diesel spec)","Air filter","Fuel filter","Pollen filter","Auto gearbox fluid (if auto)","Diff oils"],
    timingType:"Timing CHAIN — updated tensioner kit available (P/N 13506-11020)",
    commonProblems:[
      {prob:"Timing chain rattle / tensioner failure",severity:"high",desc:"Known issue on 1GD/2GD engines. Cold start rattle first 10–30 seconds. Updated tensioner kit (13506-11020) now available. Toyota extended warranty on this in some markets.",cost:"R6,000–R14,000",urgency:"Replace proactively on engines over 80,000km"},
      {prob:"EGR valve carbon buildup",severity:"medium",desc:"EGR valve clogs with carbon especially on short-trip driving. Symptoms: rough idle, black smoke, P0401 code. Clean or replace EGR. Fit EGR blanking plate as prevention.",cost:"R800–R3,500",urgency:"Clean at every major service"},
      {prob:"Injector coding / failure",severity:"high",desc:"Piezo injectors sensitive to fuel quality. SA fuel quality causes accelerated wear. Coding required after replacement (dealer scanner needed). Clean injectors first.",cost:"R2,500–R8,000 per injector",urgency:"Rough running, white smoke, high fuel consumption"},
      {prob:"DPF blockage (auto with DPF)",severity:"medium",desc:"DPF blocks if vehicle used mainly in town. Symptoms: DPF warning light, limp mode. Forced regen via scanner, or removal if legal in customer's jurisdiction.",cost:"R2,000 regen / R18,000 replacement",urgency:"Prevent with highway driving; regen every 600km"},
      {prob:"Rear diff oil leak (rear axle seal)",severity:"medium",desc:"Common on high-mileage Hilux. Pinion seal and axle seals leak. Check diff oil level at every service. Signs: oil on rim or driveshaft.",cost:"R800–R2,500",urgency:"Monitor — fill diff if low urgently"},
      {prob:"Brake wear (front pads)",severity:"medium",desc:"Heavy-duty use (loaded, towing) causes rapid front pad wear. Check at 20,000km intervals. Upgrade to Bendix or Hawk performance pads for heavy use.",cost:"R600–R1,200",urgency:"Check pads at every service"},
    ],
    recalls:[
      {id:"SA-TYT-2023-001",desc:"Timing chain tensioner inspection and replacement (build dates Jan 2016–Jun 2021)",status:"Active — check VIN with Toyota SA"},
    ],
    torqueSpecs:{
      "Wheel nuts":"115–125 Nm",
      "Spark plugs":"N/A (diesel)",
      "Sump drain plug":"35 Nm",
      "Cylinder head bolts":"70 Nm + 90°",
      "Front caliper carrier":"87 Nm",
      "Prop shaft bolts":"74 Nm",
      "Diff drain plug":"36 Nm",
    },
    partsGuide:[
      {part:"Oil filter",oem:"Toyota 90915-YZZD4",aftermarket:["Mann W719/30","Bosch 0451203194"],tipicalPrice:"R95–R160"},
      {part:"Fuel filter",oem:"Toyota 23390-0L041",aftermarket:["Mann WK939","Bosch F026402135"],tipicalPrice:"R180–R320"},
      {part:"Timing chain tensioner kit",oem:"Toyota 13506-11020",aftermarket:["INA kit — acceptable quality"],tipicalPrice:"R2,500–R5,500 (kit)"},
      {part:"EGR valve",oem:"Toyota 25620-0L120",aftermarket:["Pierburg (quality)","Valeo"],tipicalPrice:"R2,200–R4,500"},
    ],
    fluidGuide:{engine:"0W-30 or 5W-30 ACEA C3/C4 diesel (Castrol GTX Diesel, Shell Helix Diesel)",coolant:"Toyota SLLC (pink/red) — DO NOT use universal coolant",brake:"DOT 3 or DOT 4",auto:"Toyota ATF WS — DO NOT use Dexron"},
  },

  "Ford Ranger 3.2 TDCi": {
    make:"Ford", model:"Ranger 3.2 TDCi", years:"2012–2022",
    engine:"3.2L Duratorq TDCi 5-cylinder", power:"147kW / 470Nm",
    fuelType:"Diesel", gearbox:"6-speed manual / 6-speed auto",
    oilSpec:"Ford WSS-M2C934-B1 — 5W-30 diesel", oilCapacity:"9.6L (with filter)",
    coolant:"Ford Orange Coolant (OAT)",
    serviceInterval:{ minor:"10,000km or 12 months", major:"20,000km" },
    majorServiceItems:["Oil & filter","Air filter","Fuel filter (water separator)","Pollen filter","AdBlue top-up (2019+ models)"],
    timingType:"Timing BELT — replace every 125,000km or 10 years",
    commonProblems:[
      {prob:"Timing belt failure (3.2L)",severity:"high",desc:"Interference engine — belt failure = engine destruction. Many owners unaware of service interval. Check belt at 100,000km even if not due. Belt tensioner and water pump replace simultaneously.",cost:"R4,500–R9,000",urgency:"CRITICAL — engine destroyed if belt snaps"},
      {prob:"EGR cooler crack / failure",severity:"high",desc:"EGR cooler cracks causing coolant in exhaust (white smoke, coolant loss). Very common on 3.2L. Inspect at every service — check coolant level carefully.",cost:"R5,000–R12,000",urgency:"Coolant loss leads to overheating"},
      {prob:"Swirl flap failure",severity:"medium",desc:"Swirl flaps in intake manifold break and fall into engine. Causes sudden catastrophic damage. Fit swirl flap delete/blanking plugs as prevention.",cost:"R1,200 delete / R45,000 engine rebuild",urgency:"Prevention is critical — delete kit recommended"},
      {prob:"AdBlue system faults (2019+)",severity:"medium",desc:"AdBlue pump, heater and injector failures common. Fault codes P20EE, P2201. Prime system after any pump replacement. Store AdBlue away from heat.",cost:"R3,500–R8,000",urgency:"Vehicle enters start-count-down if not resolved"},
      {prob:"Dual mass flywheel wear",severity:"medium",desc:"Clunking and vibration at idle or gear changes. DMF fails especially with aggressive driving. Replace with OEM or solid flywheel conversion kit.",cost:"R8,000–R16,000",urgency:"Progressive — book in before complete failure"},
    ],
    recalls:[
      {id:"SA-FD-2022-002",desc:"Takata airbag inflator replacement (certain build dates)",status:"Active — check on fordrecall.co.za"},
    ],
    torqueSpecs:{
      "Wheel nuts":"136 Nm",
      "Sump drain plug":"20 Nm",
      "Cylinder head (stage 1)":"20 Nm",
      "Cylinder head (stage 2)":"+ 90°",
      "Cylinder head (stage 3)":"+ 90°",
      "Caliper bolts":"85 Nm",
      "Timing belt tensioner":"25 Nm",
    },
    partsGuide:[
      {part:"Oil filter",oem:"Ford 1715998",aftermarket:["Mann W11102/4","Bosch 0986B01009"],tipicalPrice:"R90–R170"},
      {part:"Timing belt kit",oem:"Ford genuine",aftermarket:["Gates TCK (complete kit — recommended)","Dayco"],tipicalPrice:"R2,200–R4,500"},
      {part:"EGR cooler",oem:"Ford 1719963",aftermarket:["Valeo","Pierburg"],tipicalPrice:"R3,200–R6,500"},
    ],
    fluidGuide:{engine:"5W-30 Ford WSS-M2C934-B1 (Motorcraft or Castrol Edge)",coolant:"Ford Orange OAT — DO NOT mix with green coolant",brake:"DOT 4",auto:"Mercon LV automatic transmission fluid"},
  },

  "BMW 3 Series N20": {
    make:"BMW", model:"3 Series (F30) N20", years:"2012–2018",
    engine:"2.0L N20B20 TwinPower Turbo", power:"135kW (320i) / 180kW (328i)",
    fuelType:"Petrol", gearbox:"8-speed ZF automatic",
    oilSpec:"BMW Longlife-04 — 5W-30 fully synthetic", oilCapacity:"5.5L (with filter)",
    coolant:"BMW blue coolant (Si-OAT)",
    serviceInterval:{ minor:"Dynamic CBS (up to 25,000km)", major:"Condition Based Servicing" },
    majorServiceItems:["Oil & filter","Micro filter","Spark plugs (every 60,000km)","CBS reset","Brake fluid (every 2 years)","ZF gearbox service (every 80,000km — BMW says 'lifetime' but NOT true)"],
    timingType:"Timing CHAIN — single-row, can stretch. Service if rattle present.",
    commonProblems:[
      {prob:"Timing chain stretch / guide failure",severity:"high",desc:"N20 single-row chain stretches. Rattle on cold start = imminent guide failure. Timing will jump if guides shatter. Full chain kit required. Very common after 100,000km.",cost:"R12,000–R22,000",urgency:"CRITICAL — do not delay. Engine damage if chain jumps."},
      {prob:"Intake valve carbon buildup (direct injection)",severity:"high",desc:"Direct injection means no fuel washing valves. Carbon builds up causing rough idle, misfires, power loss. Walnut blast cleaning every 60,000–80,000km. Fit catch can to reduce.",cost:"R3,500–R7,000 (walnut blast)",urgency:"Causes significant power loss and misfires"},
      {prob:"Vanos / Valvetronic failure",severity:"high",desc:"Vanos solenoids clog with old oil. Causes P0010/P0011/P0014 codes, rough idle, chain rattle. Use only BMW LL-04 oil and follow oil change intervals.",cost:"R2,500–R6,000",urgency:"Service immediately — causes chain damage if ignored"},
      {prob:"Water pump failure (electric pump)",severity:"high",desc:"Electric water pump fails with warning. Overheating if not caught. Many fail without warning especially after 100,000km. Replace proactively with pump and thermostat together.",cost:"R4,500–R9,000",urgency:"Overheating destroys N20 quickly"},
      {prob:"ZF 8HP gearbox — 'lifetime' fluid myth",severity:"medium",desc:"BMW says fluid is 'lifetime' — it is NOT. Fluid degrades causing shudder, hard shifts. Replace with ZF Lifeguard 8 fluid at 80,000km intervals.",cost:"R2,500–R4,500 (fluid service)",urgency:"Preventive — neglect causes R35,000+ rebuild"},
      {prob:"HPFP / fuel system noise",severity:"medium",desc:"Ticking noise from HPFP (high pressure fuel pump) is normal but excessive knock indicates wear. P0087 (fuel pressure low) common after 120,000km.",cost:"R4,000–R10,000",urgency:"Monitor with fuel pressure test"},
    ],
    recalls:[
      {id:"SA-BMW-2021-003",desc:"Takata airbag replacement (certain VINs — check with BMW SA)",status:"Active"},
    ],
    torqueSpecs:{
      "Wheel bolts":"120 Nm",
      "Spark plugs":"20 Nm",
      "Sump drain plug":"25 Nm",
      "Caliper guide bolts":"30 Nm",
      "Caliper carrier bolts":"69 Nm",
      "VANOS solenoid bolt":"10 Nm",
    },
    partsGuide:[
      {part:"Oil filter",oem:"BMW 11427953129",aftermarket:["Mann W719/30","Mahle OC1060"],tipicalPrice:"R180–R280"},
      {part:"Spark plugs (4x NGK)",oem:"BMW 12120039664",aftermarket:["NGK ILZKR8H8E","Bosch 0242245576"],tipicalPrice:"R600–R900"},
      {part:"Water pump + thermostat",oem:"BMW 11517632426",aftermarket:["Meyle HD (recommended)","Pierburg"],tipicalPrice:"R2,800–R5,500"},
      {part:"Timing chain kit",oem:"BMW N20 chain kit",aftermarket:["INA Kit 559 0001 10 (complete)","Febi kit"],tipicalPrice:"R5,500–R10,000"},
    ],
    fluidGuide:{engine:"BMW LL-04 5W-30 (Castrol Magnatec Professional OE or genuine BMW)",coolant:"BMW blue Si-OAT — never mix with green",brake:"DOT 4 low viscosity BMW spec",ZF:"ZF Lifeguard 8 — critical to use correct fluid"},
  },

  "Hyundai Tucson 2.0": {
    make:"Hyundai", model:"Tucson 2.0 MPi", years:"2015–2021",
    engine:"2.0L MPI Naturally Aspirated", power:"112kW / 192Nm",
    fuelType:"Petrol", gearbox:"6-speed manual / 6-speed auto",
    oilSpec:"5W-20 or 5W-30 (API SN/SP)", oilCapacity:"4.2L",
    coolant:"Hyundai HOAT (blue/green)",
    serviceInterval:{ minor:"15,000km or 1 year", major:"60,000km" },
    majorServiceItems:["Oil & filter","Air filter","Pollen filter","Spark plugs","Transmission fluid","Brake fluid"],
    timingType:"Timing CHAIN — generally reliable",
    commonProblems:[
      {prob:"Theta II engine failure (2.0T / 2.4L models)",severity:"high",desc:"Manufacturing defect allows metal debris in oil. Causes bearing failure and engine seizure. Hyundai SA extended replacement program active. CHECK VIN before any engine work.",cost:"Free replacement if eligible",urgency:"STOP vehicle if knocking — check VIN immediately"},
      {prob:"CVT / auto gearbox shudder",severity:"medium",desc:"Transmission shudder at low speed. Update transmission software first (dealer). Fluid change often resolves if caught early.",cost:"R1,500–R3,500 (fluid) / R25,000+ (rebuild)",urgency:"Service ASAP — software update first"},
      {prob:"AC compressor failure",severity:"low",desc:"Common on 2015–2018 models. Rattling from AC compressor. Clutch fails first — check clutch gap and charge before condemning compressor.",cost:"R3,500–R8,500",urgency:"AC only — not safety-critical"},
    ],
    recalls:[
      {id:"SA-HYU-2022-001",desc:"Theta II engine replacement program — 2015–2021 2.0T and 2.4L",status:"Active — check VIN on hyundai.co.za"},
    ],
    torqueSpecs:{
      "Wheel nuts":"100 Nm",
      "Spark plugs":"20 Nm",
      "Sump drain plug":"35 Nm",
      "Caliper carrier bolts":"75 Nm",
    },
    partsGuide:[
      {part:"Oil filter",oem:"Hyundai 26300-35504",aftermarket:["Bosch 0451103259","Mann W68/3"],tipicalPrice:"R75–R130"},
      {part:"Spark plugs (4x)",oem:"NGK LFKAR6A-11",aftermarket:["Bosch FR7LDC+"],tipicalPrice:"R320–R500"},
    ],
    fluidGuide:{engine:"5W-20 or 5W-30 API SN full synthetic",coolant:"HOAT (blue/green) — Hyundai genuine recommended",brake:"DOT 3 or DOT 4",auto:"SP-IV ATF — use Hyundai genuine"},
  },

  "Nissan NP300 Hardbody 2.5 TDi": {
    make:"Nissan", model:"NP300 Hardbody 2.5 TDi", years:"2008–present",
    engine:"2.5L YD25DDTi Turbodiesel", power:"98kW / 310Nm",
    fuelType:"Diesel", gearbox:"5-speed manual",
    oilSpec:"5W-30 or 10W-40 diesel (API CI-4)", oilCapacity:"6.7L",
    coolant:"Nissan blue coolant (IAT/HOAT)",
    serviceInterval:{ minor:"10,000km or 6 months", major:"20,000km" },
    majorServiceItems:["Oil & filter","Air filter","Fuel filter","Glow plugs (every 40,000km)"],
    timingType:"Timing CHAIN — generally durable",
    commonProblems:[
      {prob:"Head gasket failure (common on SA spec)",severity:"high",desc:"YD25 notorious for head gasket failure especially with overheating. Milky oil, white smoke, coolant loss. Requires head skim and MLS head gasket upgrade.",cost:"R7,000–R16,000",urgency:"STOP driving if coolant in oil — immediate engine damage"},
      {prob:"Cracked cylinder head",severity:"high",desc:"Related to head gasket failures — if overheated, head cracks between valve seats. Check head with pressure test before assuming gasket only.",cost:"R8,000–R20,000",urgency:"Have head tested before reassembly"},
      {prob:"Injector sealing washer leak",severity:"medium",desc:"Carbon leaks around injector seats cause ticking and black soot around injectors. Replace copper washers at every injector service.",cost:"R400–R800 (washers + labour)",urgency:"Address early to prevent injector bore damage"},
      {prob:"Intercooler pipe splits",severity:"medium",desc:"Rubber intercooler pipes crack with age and heat cycling. Power loss and black smoke. Check pipes when vehicle lacks power. Silicon replacements are better.",cost:"R800–R2,500",urgency:"Causes loss of boost and power"},
    ],
    torqueSpecs:{
      "Wheel nuts":"95–115 Nm",
      "Sump drain plug":"34 Nm",
      "Cylinder head (cold)":"118 Nm",
      "Glow plugs":"15–20 Nm",
    },
    partsGuide:[
      {part:"Oil filter",oem:"Nissan 15208-43G0A",aftermarket:["Mann W712/93","Bosch 0986AF0061"],tipicalPrice:"R90–R150"},
      {part:"Head gasket (MLS upgrade)",oem:"Nissan 11044-VM00A",aftermarket:["Fel-Pro MLS (recommended for rebuild)","Victor Reinz"],tipicalPrice:"R600–R1,800"},
    ],
    fluidGuide:{engine:"10W-40 CI-4 diesel or 5W-30 synthetic diesel",coolant:"Nissan blue HOAT — flush and replace every 60,000km",brake:"DOT 3"},
  },

  "Toyota Corolla 1.6 Prestige": {
    make:"Toyota", model:"Corolla 1.6 Prestige (E160)", years:"2013–2019",
    engine:"1.6L 1ZR-FE DOHC", power:"97kW / 160Nm",
    fuelType:"Petrol", gearbox:"6-speed manual / CVT auto",
    oilSpec:"Toyota 5W-30 or 0W-20 (for CVT models)", oilCapacity:"3.7L",
    coolant:"Toyota Red Long Life Coolant",
    serviceInterval:{ minor:"10,000km or 12 months", major:"40,000km" },
    majorServiceItems:["Oil & filter","Air filter","Spark plugs","Pollen filter","CVT fluid (auto)"],
    timingType:"Timing CHAIN — very reliable on 1ZR",
    commonProblems:[
      {prob:"CVT transmission shudder and hesitation",severity:"medium",desc:"Toyota CVT (K120) shudders under hard acceleration or on hills. Fluid change resolves most early cases. Toyota extended warranty on some CVT units.",cost:"R1,800 (fluid) / R28,000+ (replace)",urgency:"CVT fluid change first — always"},
      {prob:"Engine oil burning (1ZR — port injection)",severity:"medium",desc:"1ZR known to burn oil, especially over 100,000km. Check oil level monthly. Can indicate worn valve stem seals or piston rings.",cost:"R4,500–R12,000 (valve seals)",urgency:"Top up oil regularly — monitor consumption"},
      {prob:"AC condenser fan motor failure",severity:"low",desc:"Fan motor fails causing AC to not cool when stationary. Check fan operation with AC on.",cost:"R1,200–R2,800",urgency:"Not safety-critical — comfort issue"},
    ],
    torqueSpecs:{
      "Wheel nuts":"103 Nm",
      "Spark plugs":"25 Nm",
      "Sump drain plug":"37 Nm",
      "Caliper carrier bolts":"79 Nm",
    },
    partsGuide:[
      {part:"Oil filter",oem:"Toyota 90915-YZZD2",aftermarket:["Mann W67/1","Bosch 0986AF0060"],tipicalPrice:"R75–R140"},
      {part:"Spark plugs (4x)",oem:"Toyota 90919-01253",aftermarket:["NGK ILZKR6A-10S (iridium)","Denso SK16PR-A8"],tipicalPrice:"R280–R500"},
    ],
    fluidGuide:{engine:"5W-30 Toyota (or 0W-20 for CVT models per spec)",coolant:"Toyota Red LLC (red) — replace every 100,000km",CVT:"Toyota CVT Fluid FE — genuine only"},
  },

  "Ford EcoSport 1.0 EcoBoost": {
    make:"Ford", model:"EcoSport 1.0 EcoBoost", years:"2013–2021",
    engine:"1.0L 3-cylinder EcoBoost turbocharged", power:"92kW / 170Nm",
    fuelType:"Petrol", gearbox:"5/6-speed manual / 6-speed auto",
    oilSpec:"Ford WSS-M2C913-D — 5W-20 fully synthetic", oilCapacity:"3.8L",
    coolant:"Ford Orange (OAT)",
    serviceInterval:{ minor:"10,000km or 12 months", major:"20,000km" },
    majorServiceItems:["Oil & filter","Air filter","Spark plugs (every 60,000km)","Pollen filter","Coolant (every 4 years)"],
    timingType:"Timing BELT + balance shaft belt — replace at 125,000km or 10 years",
    commonProblems:[
      {prob:"Timing belt failure (interference engine)",severity:"high",desc:"1.0 EcoBoost is an interference engine with a rubber timing belt. Belt failure = total engine destruction. Many owners unaware it has a belt (not chain). Check history carefully.",cost:"R4,000–R8,000 (preventive) / R35,000+ (destroyed engine)",urgency:"CRITICAL — check service history immediately"},
      {prob:"Coolant loss / head gasket",severity:"high",desc:"3-cylinder engines run hot. Head gasket and coolant system integrity critical. Check coolant level regularly. White smoke or coolant smell = immediate attention.",cost:"R6,000–R14,000",urgency:"Overheating destroys 3-cylinder heads quickly"},
      {prob:"Carbon buildup (direct injection)",severity:"medium",desc:"Like all GDI engines, intake valves carbon up without port injection washing. Walnut blast at 80,000km recommended.",cost:"R2,500–R4,500",urgency:"Performance loss — book in before misfires start"},
    ],
    torqueSpecs:{
      "Wheel bolts":"130 Nm",
      "Spark plugs":"25 Nm",
      "Sump drain plug":"22 Nm",
    },
    partsGuide:[
      {part:"Oil filter",oem:"Ford 1790878",aftermarket:["Mann W613/16","Bosch 0986AF1071"],tipicalPrice:"R80–R140"},
      {part:"Timing belt + balance belt kit",oem:"Ford genuine",aftermarket:["Gates (complete kit — ONLY use quality)","Contitech"],tipicalPrice:"R2,800–R5,500 (kit)"},
    ],
    fluidGuide:{engine:"5W-20 Ford WSS-M2C913-D (Motorcraft or Castrol)",coolant:"Ford Orange OAT",brake:"DOT 4"},
  },
};

const VEHICLE_KEYS = Object.keys(VEHICLE_DB);

// ── DIAGNOSTIC SYMPTOM DATABASE ───────────────────────────────
const SYMPTOM_DB = {
  "cranks but won't start":{
    title:"Cranks But Won't Start",
    checks:[
      {system:"Fuel",items:["Check fuel level (sender can lie)","Test fuel pressure at rail","Listen for fuel pump prime (ignition on, key off)","Check fuel pump relay and fuse"]},
      {system:"Spark / Ignition",items:["Pull a plug — check for spark","Check crank position sensor signal","Check cam position sensor","Check coil pack primary resistance"]},
      {system:"Immobiliser / Anti-theft",items:["Check immobiliser light (blinking = active)","Try spare key","Check ECU for immobiliser codes","Check battery — low voltage triggers immobiliser"]},
      {system:"Timing",items:["Check timing chain/belt hasn't jumped (compression test all cylinders)","Check variable valve timing solenoid operation","Verify TDC with timing marks"]},
      {system:"Sensors",items:["Check MAF sensor (unplug and try — if it starts, MAF is faulty)","Check coolant temp sensor (ECU uses for start enrichment)","Check throttle position sensor"]},
    ],
    tools:["OBD2 scanner (check for codes first)","Fuel pressure gauge","Compression tester","Timing light","Multimeter"],
    safetyNote:"Check for petrol smell before cranking repeatedly — flooded engines risk fire.",
  },
  "engine overheating":{
    title:"Engine Overheating",
    checks:[
      {system:"Coolant Level & System",items:["CHECK LEVEL COLD ONLY — never open hot radiator","Check for external leaks (hoses, radiator, water pump)","Pressure test cooling system","Check coolant condition — brown = contaminated"]},
      {system:"Thermostat",items:["Cold test: thermostat should be closed, engine warms quickly","Hot test: top hose should get hot when thermostat opens","Stuck closed = overheating. Stuck open = slow warm-up"]},
      {system:"Water Pump",items:["Check pump impeller hasn't slipped (plastic impellers fail)","Check for weep hole leak = imminent failure","Electric pumps (BMW, VW) — test with scanner activation"]},
      {system:"Radiator & Cooling Fan",items:["Check radiator for blockages — hose hot in, cold out = blocked","Check fan operation: should come on when AC is on","Check fan fuse, relay, temp sensor"]},
      {system:"Head Gasket",items:["Check for white smoke from exhaust","Check for bubbles in coolant tank (combustion gases)","Check oil for milky appearance (coolant in oil)","Use combustion gas leak tester (CO tester in coolant tank)"]},
    ],
    tools:["Coolant pressure test kit","CO leak test kit","Infrared thermometer","Multimeter"],
    safetyNote:"NEVER remove radiator cap when engine is hot. Wait 30 min after shutdown.",
  },
  "grinding brakes":{
    title:"Grinding / Scraping Brakes",
    checks:[
      {system:"Brake Pads",items:["Check pad thickness — grinding usually means metal-on-metal","Check for uneven wear (caliper slide pin may be seized)","Check pad material — cheap pads grind even when new"]},
      {system:"Brake Discs",items:["Check disc thickness against minimum spec","Check for scoring, hot spots (blue marks), cracks","Check disc runout with dial gauge — warped disc causes pedal pulsation"]},
      {system:"Caliper",items:["Check caliper slides — seized slides cause one-sided pad wear","Check piston boot for cracks — seized piston causes grinding","Check caliper guide bolt torque"]},
      {system:"Wheel Bearing",items:["Grinding that changes with cornering = wheel bearing","Jack wheel and check for play — grab at 12 & 6, 9 & 3","Spin wheel by hand — rough rotation = bearing"]},
    ],
    tools:["Vernier caliper (disc thickness)","Dial gauge (runout)","Hydraulic jack and stands","Torque wrench"],
    safetyNote:"Do NOT allow vehicle on road with metal-on-metal brakes. No exceptions.",
  },
  "rough idle":{
    title:"Rough / Hunting Idle",
    checks:[
      {system:"Air System",items:["Check for vacuum leaks — spray carburetor cleaner around hoses (RPM change = leak)","Check MAF sensor — unplug to test (idle smooths = faulty MAF)","Check throttle body for carbon buildup","Check PCV valve and hose"]},
      {system:"Fuel System",items:["Check for misfires with scanner","Check injector pulse with noid light","Fuel pressure test — low pressure causes rough idle","Check for blocked fuel filter"]},
      {system:"Ignition",items:["Check spark plug condition — fouling, gap, type","Check coil packs with coil tester or swap method","Check plug leads (on older vehicles) for cracks"]},
      {system:"Mechanical",items:["Compression test — low cylinder = burnt valve or rings","Check cam timing — timing chain stretch can retard cam","Check for cracked intake manifold"]},
    ],
    tools:["OBD2 scanner with live data (RPM, MAF, O2 sensors)","Vacuum gauge","Compression tester","Multimeter / noid light set"],
    safetyNote:null,
  },
  "white smoke from exhaust":{
    title:"White Smoke From Exhaust",
    checks:[
      {system:"Distinguish: Normal vs Serious",items:["Cold white smoke on startup (disappears in 2 min) = normal condensation","Continuous white smoke when warm = coolant burning = HEAD GASKET","Sweet smell = coolant (serious). No smell = possibly oil mist (worn engine)"]},
      {system:"Coolant System",items:["Check coolant level — dropping level confirms leak","Check for bubbles in coolant reservoir","CO tester in coolant reservoir — detects combustion gases","Check oil for milky / emulsified appearance"]},
      {system:"Head Gasket Diagnosis",items:["Compression test — look for two adjacent low cylinders","Block test (combustion gas in coolant) = definitive test","Pressure test cooling system after warmup — look for pressure loss"]},
      {system:"Other Causes",items:["Cracked cylinder head (pressure test head separately)","Cracked engine block (rare)","Coolant injector O-ring on direct injection engines"]},
    ],
    tools:["CO leak test block tester","Coolant pressure tester","Compression tester","Combustion sniffer"],
    safetyNote:"Do not run engine with confirmed coolant in cylinders — hydrolock risk.",
  },
  "car pulls to one side":{
    title:"Vehicle Pulls Left or Right",
    checks:[
      {system:"Tyre Pressure",items:["Check all four tyre pressures — uneven pressure is #1 cause","Check tyre condition — worn or damaged tyre causes pull","Check for bulges on the pulling side"]},
      {system:"Brakes",items:["Brake caliper seized on pulling side = pull under braking only","Check for brake drag — wheel hot after driving = seized caliper","Bleed brakes if pull under braking"]},
      {system:"Alignment & Steering",items:["Front wheel alignment — check toe and camber","Damaged or bent suspension components (check after kerb strike)","Worn track rod ends cause pull and wander"]},
      {system:"Suspension",items:["Check shock absorbers — weak shock on pulling side","Check spring height — broken spring causes severe lean and pull","Check wheel bearing — dragging bearing causes pull"]},
    ],
    tools:["Tyre pressure gauge","Wheel alignment gauge (basic toe plates)","Suspension inspection lamp"],
    safetyNote:"Severe pulling can indicate a brake failure. Test brakes carefully.",
  },
};

// ── NAV ───────────────────────────────────────────────────────
const NAV_ITEMS = [
  {k:"intel",    icon:"◈", label:"Vehicle Intel"},
  {k:"diag",     icon:"⌬", label:"AI Diagnostics"},
  {k:"workshop", icon:"⟶", label:"Workshop OS"},
  {k:"parts",    icon:"⊕", label:"Smart Parts"},
  {k:"tech",     icon:"⊛", label:"Tech Bulletins"},
];

// ── APP ROOT ──────────────────────────────────────────────────
export default function AMech() {
  const [user, setUser]         = useLS("am3_user", null);
  const [jobs, setJobs]         = useLS("am3_jobs", []);
  const [vehicles, setVehicles] = useLS("am3_vehicles", []);
  const [orders, setOrders]     = useLS("am3_orders", []);
  const [staff, setStaff]       = useLS("am3_staff", []);
  const [ts, setTs]             = useLS("am3_ts", {});
  const [screen, setScreen]     = useState("intel");
  const [toast, setToast]       = useState(null);
  const [modal, setModal]       = useState(null);

  const showToast = (msg, type="ok") => { setToast({msg,type}); setTimeout(()=>setToast(null),3200); };

  if (!user) return <Login onLogin={setUser} />;

  const ctx = { user, jobs, setJobs, vehicles, setVehicles, orders, setOrders, staff, setStaff, ts, setTs, showToast, setModal };

  const SCREENS = {
    intel:    <IntelScreen    {...ctx} />,
    diag:     <DiagnosticAI  {...ctx} />,
    workshop: <WorkshopOS    {...ctx} />,
    parts:    <SmartParts    {...ctx} />,
    tech:     <TechBulletins />,
  };

  return (
    <div style={{display:"flex",height:"100vh",background:T.bg,color:T.text,fontFamily:"'Syne','DM Sans',sans-serif",overflow:"hidden"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:3px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:${T.border2};border-radius:3px}
        input,select,textarea,button{font-family:'Syne',sans-serif}
        input[type=number]::-webkit-inner-spin-button{display:none}
        .inp{background:${T.surface};border:1px solid ${T.border};color:${T.text};border-radius:7px;padding:10px 13px;font-size:13px;width:100%;outline:none;transition:border-color .15s}
        .inp:focus{border-color:${T.lime}}
        .sel{background:${T.surface};border:1px solid ${T.border};color:${T.text};border-radius:7px;padding:10px 13px;font-size:13px;width:100%;outline:none}
        textarea.inp{resize:vertical;min-height:80px}
        .lbl{font-size:10px;font-weight:700;letter-spacing:1.4px;color:${T.muted};text-transform:uppercase;margin-bottom:6px;display:block}
        .btn{cursor:pointer;border:none;border-radius:7px;font-weight:700;font-size:13px;padding:9px 18px;transition:all .15s;display:inline-flex;align-items:center;gap:7px;letter-spacing:.2px}
        .btn-lime{background:${T.lime};color:${T.bg};font-weight:800}
        .btn-lime:hover{background:#ccff44;transform:translateY(-1px)}
        .btn-ghost{background:transparent;color:${T.muted3};border:1px solid ${T.border2}}
        .btn-ghost:hover{border-color:${T.lime};color:${T.lime}}
        .btn-red{background:${T.redBg};color:${T.red};border:1px solid ${T.red}30}
        .btn-red:hover{background:${T.red};color:#fff}
        .btn-cyan{background:${T.cyanBg};color:${T.cyan};border:1px solid ${T.cyan}30}
        .btn-cyan:hover{background:${T.cyan}22}
        .card{background:${T.card};border:1px solid ${T.border};border-radius:10px}
        .tag{display:inline-flex;align-items:center;padding:3px 9px;border-radius:5px;font-size:10px;font-weight:700;letter-spacing:.6px;white-space:nowrap}
        .mono{font-family:'DM Mono',monospace}
        .nav-btn{display:flex;align-items:center;gap:10px;width:100%;padding:11px 13px;background:transparent;border:none;color:${T.muted};font-size:13px;font-weight:600;cursor:pointer;transition:all .12s;border-radius:8px;letter-spacing:.3px;text-align:left}
        .nav-btn:hover{background:${T.surface};color:${T.text}}
        .nav-btn.on{background:${T.limeBg};color:${T.lime};border:1px solid ${T.limeBr}}
        .overlay{position:fixed;inset:0;background:rgba(4,4,8,.9);display:flex;align-items:center;justify-content:center;z-index:1000;backdrop-filter:blur(6px)}
        .fade{animation:fadeUp .2s ease}
        @keyframes fadeUp{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}
        .shimmer{background:linear-gradient(90deg,${T.card} 25%,${T.cardHi} 50%,${T.card} 75%);background-size:400px 100%;animation:shimmer 1.5s infinite}
        @keyframes shimmer{0%{background-position:-400px 0}100%{background-position:400px 0}}
        .grid-lines{background-image:linear-gradient(${T.border}50 1px,transparent 1px),linear-gradient(90deg,${T.border}50 1px,transparent 1px);background-size:32px 32px}
        .tbl th{font-size:10px;font-weight:700;letter-spacing:1.2px;color:${T.muted};text-transform:uppercase;padding:8px 12px;text-align:left;border-bottom:1px solid ${T.border}}
        .tbl td{padding:10px 12px;font-size:13px;border-bottom:1px solid ${T.border};vertical-align:middle}
        .tbl tbody tr{transition:background .1s}
        .tbl tbody tr:hover td{background:${T.surface}}
        .tbl tr:last-child td{border-bottom:none}
        .severity-high{background:${T.redBg};border-left:3px solid ${T.red}}
        .severity-medium{background:${T.amberBg};border-left:3px solid ${T.amber}}
        .severity-low{background:${T.greenBg};border-left:3px solid ${T.green}}
      `}</style>

      {/* SIDEBAR */}
      <aside style={{width:216,background:T.surface,borderRight:`1px solid ${T.border}`,display:"flex",flexDirection:"column",flexShrink:0}}>
        <div style={{padding:"20px 16px 14px",borderBottom:`1px solid ${T.border}`}}>
          <div style={{display:"flex",alignItems:"center",gap:4}}>
            <span style={{fontSize:26,fontWeight:800,background:`linear-gradient(135deg,${T.lime},${T.cyan})`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>▲</span>
            <span style={{fontSize:20,fontWeight:800,letterSpacing:.5,color:T.text}}>MECH</span>
          </div>
          <div style={{fontSize:9,color:T.muted,letterSpacing:2.5,marginTop:3,textTransform:"uppercase"}}>Workshop Intelligence</div>
          <div style={{fontSize:9,color:T.muted,letterSpacing:1.5,marginTop:1,textTransform:"uppercase"}}>By Business Hustle</div>
        </div>

        <nav style={{flex:1,padding:"10px 8px",display:"flex",flexDirection:"column",gap:2}}>
          {NAV_ITEMS.map(n=>(
            <button key={n.k} className={`nav-btn ${screen===n.k?"on":""}`} onClick={()=>setScreen(n.k)}>
              <span style={{fontSize:14}}>{n.icon}</span>{n.label}
            </button>
          ))}
        </nav>

        {/* INTELLIGENCE BADGE */}
        <div style={{margin:"0 8px 8px",background:T.limeBg,border:`1px solid ${T.limeBr}`,borderRadius:8,padding:"10px 12px"}}>
          <div style={{fontSize:10,fontWeight:800,color:T.lime,letterSpacing:1,marginBottom:4}}>AI POWERED</div>
          <div style={{fontSize:11,color:T.muted3,lineHeight:1.5}}>Diagnostics powered by Claude · Anthropic</div>
        </div>

        <div style={{padding:"10px 14px",borderTop:`1px solid ${T.border}`}}>
          <div style={{fontSize:11,fontWeight:700,color:T.text}}>{user.name}</div>
          <div style={{fontSize:10,color:T.muted,marginTop:1}}>{user.workshop}</div>
          <button className="btn btn-ghost" onClick={()=>setUser(null)} style={{width:"100%",marginTop:8,fontSize:11,padding:"7px 0"}}>Sign Out</button>
        </div>
      </aside>

      {/* MAIN */}
      <main style={{flex:1,overflow:"hidden",display:"flex",flexDirection:"column"}}>
        <header style={{background:T.surface,borderBottom:`1px solid ${T.border}`,padding:"12px 24px",display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <div style={{width:3,height:18,background:T.lime,borderRadius:2}}/>
            <span style={{fontWeight:800,fontSize:14,letterSpacing:.4}}>{NAV_ITEMS.find(n=>n.k===screen)?.label}</span>
          </div>
          <div style={{fontSize:11,color:T.muted,background:T.card,border:`1px solid ${T.border}`,borderRadius:6,padding:"6px 12px",fontFamily:"'DM Mono',monospace"}}>
            {new Date().toLocaleDateString("en-ZA",{weekday:"short",day:"numeric",month:"short",year:"numeric"})}
          </div>
        </header>
        <div style={{flex:1,overflow:"auto",padding:22}} className="fade" key={screen}>
          {SCREENS[screen]}
        </div>
      </main>

      {toast && (
        <div className="fade" style={{position:"fixed",bottom:20,right:20,background:toast.type==="ok"?T.lime:toast.type==="warn"?T.amber:T.red,color:toast.type==="ok"?T.bg:"#fff",padding:"10px 16px",borderRadius:8,fontWeight:700,fontSize:13,zIndex:9999,boxShadow:"0 8px 32px rgba(0,0,0,.7)"}}>
          {toast.type==="ok"?"✓ ":"⚠ "}{toast.msg}
        </div>
      )}
      {modal && <ModalRouter modal={modal} close={()=>setModal(null)} ctx={ctx}/>}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
//  LOGIN
// ─────────────────────────────────────────────────────────────
function Login({onLogin}){
  const[f,sF]=useState({name:"",workshop:"",phone:"",vat:"",labour:"650"});
  return(
    <div style={{height:"100vh",background:T.bg,display:"flex",alignItems:"center",justifyContent:"center",position:"relative",overflow:"hidden"}} className="grid-lines">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&display=swap');*{box-sizing:border-box;margin:0;padding:0}.inp{background:#0c0c14;border:1px solid #1c1c2e;color:#eeeef8;border-radius:7px;padding:10px 13px;font-size:13px;width:100%;outline:none;font-family:'Syne',sans-serif;transition:border-color .15s}.inp:focus{border-color:#b8f542}.lbl{font-size:10px;font-weight:700;letter-spacing:1.4px;color:#4a4a6a;text-transform:uppercase;margin-bottom:6px;display:block}`}</style>
      <div style={{position:"absolute",top:"40%",left:"50%",transform:"translate(-50%,-50%)",width:700,height:700,background:`radial-gradient(circle,${T.lime}06 0%,transparent 65%)`,pointerEvents:"none"}}/>
      <div style={{width:"100%",maxWidth:420,padding:24,position:"relative"}}>
        <div style={{textAlign:"center",marginBottom:32}}>
          <div style={{fontSize:60,fontWeight:800,letterSpacing:-4,background:`linear-gradient(135deg,${T.lime} 0%,${T.cyan} 100%)`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",lineHeight:1,fontFamily:"'Syne',sans-serif"}}>▲MECH</div>
          <div style={{fontSize:12,color:T.muted,letterSpacing:3,marginTop:10,textTransform:"uppercase",fontFamily:"'Syne',sans-serif"}}>Workshop Intelligence Platform</div>
          <div style={{fontSize:12,color:T.muted2,marginTop:6}}>The Google + OS for African Mechanics 🇿🇦</div>
          <div style={{fontSize:11,color:T.muted,marginTop:4}}>Built by Business Hustle · hustleportal.online</div>
        </div>
        <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:26}}>
          <div style={{fontWeight:800,fontSize:15,marginBottom:18}}>Set Up Your Workshop</div>
          <div style={{display:"flex",flexDirection:"column",gap:13}}>
            {[["Your Name","name","e.g. Sipho Dlamini"],["Workshop Name","workshop","e.g. Dlamini Auto"],["Cell Number","phone","071 234 5678"],["VAT Number (opt)","vat","4560123456"],["Labour Rate /hr (R)","labour","650"]].map(([l,k,p])=>(
              <div key={k}><span className="lbl">{l}</span><input className="inp" placeholder={p} value={f[k]} onChange={e=>sF({...f,[k]:e.target.value})}/></div>
            ))}
            <button onClick={()=>{if(f.name&&f.workshop)onLogin({...f,id:genId("U")});}} style={{background:T.lime,color:T.bg,border:"none",borderRadius:8,padding:"13px 0",fontWeight:800,fontSize:14,cursor:"pointer",letterSpacing:.5,fontFamily:"'Syne',sans-serif",marginTop:4,transition:"background .15s"}}
              onMouseEnter={e=>e.currentTarget.style.background="#ccff44"}
              onMouseLeave={e=>e.currentTarget.style.background=T.lime}>
              Launch ▲MECH →
            </button>
          </div>
          <div style={{textAlign:"center",marginTop:12,fontSize:11,color:T.muted}}>Free · Data stays on your device · 🇿🇦</div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
//  VEHICLE INTELLIGENCE — The "Google" for each car
// ─────────────────────────────────────────────────────────────
function IntelScreen(){
  const[selected,setSelected]=useState(null);
  const[tab,setTab]=useState("overview");
  const[search,setSearch]=useState("");

  const filtered = VEHICLE_KEYS.filter(k=>k.toLowerCase().includes(search.toLowerCase()));
  const v = selected ? VEHICLE_DB[selected] : null;

  const sevCol = s=>s==="high"?T.red:s==="medium"?T.amber:T.green;
  const sevBg  = s=>s==="high"?T.redBg:s==="medium"?T.amberBg:T.greenBg;

  const TABS = ["overview","problems","torque","parts","fluids","recalls"];

  return(
    <div style={{display:"flex",gap:16,height:"calc(100vh - 130px)"}}>
      {/* VEHICLE LIST */}
      <div style={{width:260,display:"flex",flexDirection:"column",gap:10,flexShrink:0}}>
        <div style={{fontWeight:800,fontSize:13,letterSpacing:.5,color:T.muted,marginBottom:2}}>SELECT VEHICLE</div>
        <input className="inp" placeholder="Search models..." value={search} onChange={e=>setSearch(e.target.value)}/>
        <div style={{flex:1,overflowY:"auto",display:"flex",flexDirection:"column",gap:6}}>
          {filtered.map(k=>{
            const vd=VEHICLE_DB[k];
            const issues=vd.commonProblems.filter(p=>p.severity==="high").length;
            return(
              <div key={k} className="card" onClick={()=>{setSelected(k);setTab("overview");}} style={{padding:"12px 14px",cursor:"pointer",borderColor:selected===k?T.lime:T.border,transition:"border-color .15s",position:"relative",overflow:"hidden"}}>
                {selected===k && <div style={{position:"absolute",left:0,top:0,bottom:0,width:3,background:T.lime}}/>}
                <div style={{fontWeight:800,fontSize:12,letterSpacing:.3}}>{vd.make}</div>
                <div style={{fontWeight:600,fontSize:12,color:T.muted3,marginTop:1}}>{vd.model}</div>
                <div style={{fontSize:10,color:T.muted,marginTop:3}}>{vd.years}</div>
                {issues>0&&<div style={{marginTop:6,display:"flex",gap:4,alignItems:"center"}}><span style={{width:6,height:6,borderRadius:"50%",background:T.red,display:"inline-block"}}/>
                  <span style={{fontSize:10,color:T.red,fontWeight:700}}>{issues} known high-risk issue{issues>1?"s":""}</span></div>}
              </div>
            );
          })}
        </div>
      </div>

      {/* INTEL PANEL */}
      <div style={{flex:1,overflowY:"auto",display:"flex",flexDirection:"column",gap:14}}>
        {!v ? (
          <div className="card" style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:16,color:T.muted,minHeight:400}}>
            <div style={{fontSize:52,opacity:.3}}>◈</div>
            <div style={{fontWeight:800,fontSize:16,color:T.muted3}}>Select a vehicle to view its intelligence profile</div>
            <div style={{fontSize:13,color:T.muted,maxWidth:360,textAlign:"center",lineHeight:1.7}}>Deep profiles covering common problems, service specs, torque data, parts guidance, and active recalls for the most popular SA vehicles.</div>
            <div style={{display:"flex",gap:8,flexWrap:"wrap",justifyContent:"center",maxWidth:400}}>
              {VEHICLE_KEYS.slice(0,4).map(k=>(
                <button key={k} className="btn btn-ghost" style={{fontSize:11}} onClick={()=>{setSelected(k);setTab("overview");}}>{VEHICLE_DB[k].model}</button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* VEHICLE HEADER */}
            <div className="card" style={{padding:20,position:"relative",overflow:"hidden"}}>
              <div style={{position:"absolute",right:-20,top:-20,width:180,height:180,background:`radial-gradient(${T.lime}08,transparent 70%)`,pointerEvents:"none"}}/>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                <div>
                  <div style={{fontSize:11,color:T.muted,fontWeight:700,letterSpacing:1,marginBottom:4}}>{v.make.toUpperCase()}</div>
                  <div style={{fontWeight:800,fontSize:22,letterSpacing:.3}}>{v.model}</div>
                  <div style={{fontSize:13,color:T.muted3,marginTop:4}}>{v.years} · {v.engine}</div>
                  <div style={{display:"flex",gap:8,marginTop:10,flexWrap:"wrap"}}>
                    <span className="tag" style={{background:T.limeBg,color:T.lime,border:`1px solid ${T.limeBr}`}}>{v.fuelType}</span>
                    <span className="tag" style={{background:T.border2,color:T.muted3}}>{v.power}</span>
                    <span className="tag" style={{background:T.border2,color:T.muted3}}>{v.timingType.split("—")[0].trim()}</span>
                    {v.recalls?.length>0 && <span className="tag" style={{background:T.redBg,color:T.red}}>⚠ {v.recalls.length} Active Recall{v.recalls.length>1?"s":""}</span>}
                  </div>
                </div>
                <div style={{textAlign:"right"}}>
                  <div style={{fontSize:11,color:T.muted}}>Service interval</div>
                  <div style={{fontWeight:800,fontSize:13,color:T.lime,marginTop:2}}>{v.serviceInterval.minor}</div>
                  <div style={{fontSize:11,color:T.muted,marginTop:1}}>Minor · {v.serviceInterval.major} Major</div>
                </div>
              </div>
            </div>

            {/* TABS */}
            <div style={{display:"flex",gap:0,background:T.card,border:`1px solid ${T.border}`,borderRadius:8,overflow:"hidden",flexShrink:0}}>
              {TABS.map((t,i)=>(
                <button key={t} onClick={()=>setTab(t)} style={{flex:1,padding:"11px 4px",background:tab===t?T.limeBg:"transparent",color:tab===t?T.lime:T.muted,border:"none",borderRight:i<TABS.length-1?`1px solid ${T.border}`:"none",cursor:"pointer",fontSize:11,fontWeight:700,fontFamily:"'Syne',sans-serif",textTransform:"uppercase",letterSpacing:.8,transition:"all .15s"}}>
                  {t==="problems"&&v.commonProblems.filter(p=>p.severity==="high").length>0?`${t} ⚠`:t}
                </button>
              ))}
            </div>

            {/* TAB CONTENT */}
            {tab==="overview" && (
              <div className="fade" style={{display:"flex",flexDirection:"column",gap:12}}>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
                  <div className="card" style={{padding:18}}>
                    <div style={{fontWeight:800,fontSize:11,letterSpacing:1,color:T.muted,marginBottom:14}}>ENGINE SPECS</div>
                    {[["Engine",v.engine],["Power",v.power],["Fuel",v.fuelType],["Gearbox",v.gearbox],["Timing",v.timingType.split("—")[0].trim()]].map(([l,val])=>(
                      <div key={l} style={{display:"flex",justifyContent:"space-between",padding:"7px 0",borderBottom:`1px solid ${T.border}`,fontSize:12}}>
                        <span style={{color:T.muted}}>{l}</span>
                        <span style={{fontWeight:600,textAlign:"right",maxWidth:"55%"}}>{val}</span>
                      </div>
                    ))}
                  </div>
                  <div className="card" style={{padding:18}}>
                    <div style={{fontWeight:800,fontSize:11,letterSpacing:1,color:T.muted,marginBottom:14}}>OIL & FLUIDS QUICK REF</div>
                    {[["Engine oil spec",v.oilSpec],["Oil capacity",v.oilCapacity],["Coolant type",v.coolant]].map(([l,val])=>(
                      <div key={l} style={{marginBottom:12}}>
                        <div style={{fontSize:10,color:T.muted,fontWeight:700,letterSpacing:.8,marginBottom:3}}>{l.toUpperCase()}</div>
                        <div style={{fontSize:12,fontWeight:700,color:T.lime}}>{val}</div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="card" style={{padding:18}}>
                  <div style={{fontWeight:800,fontSize:11,letterSpacing:1,color:T.muted,marginBottom:14}}>MAJOR SERVICE CHECKLIST</div>
                  <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
                    {v.majorServiceItems.map((item,i)=>(
                      <span key={i} className="tag" style={{background:T.border2,color:T.muted3,fontSize:11,padding:"5px 12px"}}>✓ {item}</span>
                    ))}
                  </div>
                </div>
                {v.timingType.includes("BELT") && (
                  <div style={{background:T.redBg,border:`1px solid ${T.red}40`,borderRadius:8,padding:"14px 16px",display:"flex",gap:12,alignItems:"flex-start"}}>
                    <span style={{fontSize:20,flexShrink:0}}>⚠</span>
                    <div>
                      <div style={{fontWeight:800,fontSize:13,color:T.red,marginBottom:4}}>TIMING BELT — REPLACEMENT REQUIRED</div>
                      <div style={{fontSize:12,color:T.muted3,lineHeight:1.6}}>{v.timingType} · This is an interference engine. Belt failure = engine destruction. Always check service history for timing belt replacement.</div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {tab==="problems" && (
              <div className="fade" style={{display:"flex",flexDirection:"column",gap:10}}>
                <div style={{fontSize:12,color:T.muted,marginBottom:4}}>Known issues ranked by severity. Sourced from manufacturer bulletins, workshop data, and owner reports.</div>
                {v.commonProblems.map((p,i)=>(
                  <div key={i} className={`card severity-${p.severity}`} style={{padding:18,transition:"border-color .15s"}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
                      <div style={{flex:1}}>
                        <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap",marginBottom:6}}>
                          <span className="tag" style={{background:sevBg(p.severity),color:sevCol(p.severity)}}>{p.severity.toUpperCase()}</span>
                          <span style={{fontWeight:800,fontSize:14}}>{p.prob}</span>
                        </div>
                        <div style={{fontSize:13,color:T.muted3,lineHeight:1.65}}>{p.desc}</div>
                      </div>
                    </div>
                    <div style={{display:"flex",gap:16,flexWrap:"wrap",marginTop:10,paddingTop:10,borderTop:`1px solid ${T.border}`}}>
                      <div><span style={{fontSize:10,color:T.muted,fontWeight:700,letterSpacing:.8}}>TYPICAL COST </span><span style={{fontSize:12,fontWeight:800,color:T.lime}}>{p.cost}</span></div>
                      <div><span style={{fontSize:10,color:T.muted,fontWeight:700,letterSpacing:.8}}>ACTION </span><span style={{fontSize:12,fontWeight:700,color:sevCol(p.severity)}}>{p.urgency}</span></div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab==="torque" && (
              <div className="fade">
                <div className="card" style={{overflow:"hidden"}}>
                  <div style={{padding:"14px 18px",borderBottom:`1px solid ${T.border}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                    <div style={{fontWeight:800,fontSize:13}}>TORQUE SPECIFICATIONS</div>
                    <span style={{fontSize:11,color:T.muted}}>Always verify with workshop manual</span>
                  </div>
                  <table className="tbl" style={{width:"100%",borderCollapse:"collapse"}}>
                    <thead><tr><th>Fastener</th><th style={{textAlign:"right"}}>Torque Spec</th></tr></thead>
                    <tbody>
                      {Object.entries(v.torqueSpecs).map(([k,val])=>(
                        <tr key={k}>
                          <td style={{fontWeight:600}}>{k}</td>
                          <td style={{textAlign:"right",fontFamily:"'DM Mono',monospace",fontWeight:800,fontSize:14,color:T.lime}}>{val}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div style={{padding:"12px 18px",fontSize:11,color:T.muted,borderTop:`1px solid ${T.border}`}}>⚠ Torque specs are reference values. Always use manufacturer workshop manual for safety-critical fasteners.</div>
                </div>
              </div>
            )}

            {tab==="parts" && (
              <div className="fade" style={{display:"flex",flexDirection:"column",gap:10}}>
                <div style={{fontSize:12,color:T.muted,marginBottom:4}}>OEM part numbers and quality aftermarket alternatives for common service items.</div>
                {(v.partsGuide||[]).map((p,i)=>(
                  <div key={i} className="card" style={{padding:18}}>
                    <div style={{fontWeight:800,fontSize:14,marginBottom:12}}>{p.part}</div>
                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
                      <div>
                        <div style={{fontSize:10,color:T.muted,fontWeight:700,letterSpacing:.8,marginBottom:6}}>OEM PART NUMBER</div>
                        <div style={{fontFamily:"'DM Mono',monospace",fontWeight:700,fontSize:13,color:T.cyan}}>{p.oem}</div>
                      </div>
                      <div>
                        <div style={{fontSize:10,color:T.muted,fontWeight:700,letterSpacing:.8,marginBottom:6}}>TYPICAL PRICE</div>
                        <div style={{fontWeight:800,fontSize:14,color:T.lime}}>{p.tipicalPrice}</div>
                      </div>
                      <div style={{gridColumn:"span 2"}}>
                        <div style={{fontSize:10,color:T.muted,fontWeight:700,letterSpacing:.8,marginBottom:8}}>QUALITY AFTERMARKET ALTERNATIVES</div>
                        <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                          {p.aftermarket.map((a,j)=>(
                            <span key={j} className="tag" style={{background:T.greenBg,color:T.green,fontSize:11,padding:"4px 10px"}}>✓ {a}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab==="fluids" && (
              <div className="fade" style={{display:"flex",flexDirection:"column",gap:10}}>
                {Object.entries(v.fluidGuide).map(([k,val])=>(
                  <div key={k} className="card" style={{padding:18}}>
                    <div style={{fontSize:10,color:T.muted,fontWeight:700,letterSpacing:1,marginBottom:8}}>{k.toUpperCase()} FLUID</div>
                    <div style={{fontSize:13,fontWeight:700,color:T.lime,lineHeight:1.6}}>{val}</div>
                  </div>
                ))}
              </div>
            )}

            {tab==="recalls" && (
              <div className="fade" style={{display:"flex",flexDirection:"column",gap:10}}>
                {(!v.recalls||v.recalls.length===0)
                  ? <div className="card" style={{padding:40,textAlign:"center",color:T.muted}}><div style={{fontSize:32,marginBottom:8}}>✓</div><div>No known active recalls for this model</div></div>
                  : v.recalls.map((r,i)=>(
                      <div key={i} style={{background:T.redBg,border:`1px solid ${T.red}40`,borderRadius:10,padding:20}}>
                        <div style={{display:"flex",gap:10,alignItems:"flex-start"}}>
                          <span style={{fontSize:24,flexShrink:0}}>⚠</span>
                          <div>
                            <div style={{fontFamily:"'DM Mono',monospace",fontSize:11,color:T.red,fontWeight:700,marginBottom:6}}>{r.id}</div>
                            <div style={{fontWeight:800,fontSize:14,marginBottom:8}}>{r.desc}</div>
                            <span className="tag" style={{background:T.redBg,color:T.red,border:`1px solid ${T.red}40`}}>{r.status}</span>
                          </div>
                        </div>
                      </div>
                    ))
                }
                <div style={{background:T.amberBg,border:`1px solid ${T.amber}30`,borderRadius:8,padding:"12px 16px",fontSize:12,color:T.muted3,lineHeight:1.6}}>
                  💡 Always check VIN against manufacturer's official recall database before doing paid repair work that may be covered under a recall program. Customer vehicles may qualify for free replacement.
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
//  AI DIAGNOSTIC — Claude-powered diagnostic assistant
// ─────────────────────────────────────────────────────────────
function DiagnosticAI({vehicles}){
  const[mode,setMode]=useState("symptom"); // symptom | ai | obd
  const[symptom,setSymptom]=useState("");
  const[customSymptom,setCustomSymptom]=useState("");
  const[result,setResult]=useState(null);
  const[aiChat,setAiChat]=useState([]);
  const[aiInput,setAiInput]=useState("");
  const[aiLoading,setAiLoading]=useState(false);
  const[vehicleCtx,setVehicleCtx]=useState("");
  const[obdCode,setObdCode]=useState("");
  const bottomRef=useRef(null);

  useEffect(()=>{if(bottomRef.current)bottomRef.current.scrollIntoView({behavior:"smooth"});},[aiChat]);

  const lookupSymptom = (s) => {
    const key = Object.keys(SYMPTOM_DB).find(k=>k===s||s.toLowerCase().includes(k));
    setResult(key?SYMPTOM_DB[key]:null);
    setSymptom(s);
  };

  const sendToAI = async (msg) => {
    if (!msg.trim()||aiLoading) return;
    const userMsg = {role:"user",content:msg};
    setAiChat(prev=>[...prev,userMsg]);
    setAiInput("");
    setAiLoading(true);

    const systemPrompt = `You are AMech AI — an expert automotive diagnostic assistant built specifically for independent mechanics in South Africa.

Your role: Turn mechanic observations into structured, confident diagnostic paths. You are NOT a chatbot — you are a diagnostic tool.

When a mechanic describes a symptom or problem:
1. Identify the most likely cause(s) with probability ranking
2. Give a step-by-step diagnostic procedure
3. List required tools
4. Estimate repair cost in South African Rands (R)
5. Flag safety concerns
6. Mention common mistakes to avoid

Context about South African mechanics:
- Most work on: Toyota Hilux, VW Polo, Ford Ranger, BMW 3 Series, Hyundai Tucson, Nissan NP300, Corolla
- SA fuel quality is lower than Europe — fuel system issues are more common
- Many workshops don't have dealer scanners — suggest non-dealer solutions where possible
- Cost of living context: labour rate roughly R400–R900/hour, parts often 30-50% more than Europe

${vehicleCtx ? `Vehicle being worked on: ${vehicleCtx}` : ""}

Format your response with clear sections. Be direct and practical. Mechanics need confidence, not hedging. End with a "Most Likely Diagnosis" summary.`;

    try{
      const resp = await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          model:"claude-sonnet-4-20250514",
          max_tokens:1000,
          system:systemPrompt,
          messages:[...aiChat,userMsg].filter(m=>m.role&&m.content),
        })
      });
      const data = await resp.json();
      const text = data.content?.map(c=>c.text||"").join("\n")||"Error getting response.";
      setAiChat(prev=>[...prev,{role:"assistant",content:text}]);
    } catch(e){
      setAiChat(prev=>[...prev,{role:"assistant",content:"Connection error. Check your network and try again."}]);
    }
    setAiLoading(false);
  };

  const SYMPTOM_KEYS = Object.keys(SYMPTOM_DB);

  return(
    <div style={{display:"flex",flexDirection:"column",gap:14,height:"calc(100vh - 130px)"}}>
      {/* MODE TABS */}
      <div style={{display:"flex",gap:0,background:T.card,border:`1px solid ${T.border}`,borderRadius:8,overflow:"hidden",flexShrink:0}}>
        {[["symptom","📋 Symptom Database"],["ai","🤖 AI Diagnostic Chat"],["obd","🔍 OBD2 Code Lookup"]].map(([k,l],i)=>(
          <button key={k} onClick={()=>setMode(k)} style={{flex:1,padding:"12px 8px",background:mode===k?T.limeBg:"transparent",color:mode===k?T.lime:T.muted,border:"none",borderRight:i<2?`1px solid ${T.border}`:"none",cursor:"pointer",fontSize:12,fontWeight:700,fontFamily:"'Syne',sans-serif",transition:"all .15s"}}>{l}</button>
        ))}
      </div>

      {/* SYMPTOM MODE */}
      {mode==="symptom" && (
        <div style={{display:"flex",gap:14,flex:1,overflow:"hidden"}}>
          <div style={{width:260,display:"flex",flexDirection:"column",gap:8,flexShrink:0}}>
            <div style={{fontSize:11,fontWeight:700,color:T.muted,letterSpacing:1,marginBottom:4}}>SELECT SYMPTOM</div>
            {SYMPTOM_KEYS.map(k=>(
              <button key={k} className="card" onClick={()=>lookupSymptom(k)} style={{padding:"10px 14px",cursor:"pointer",background:symptom===k?T.limeBg:T.card,border:`1px solid ${symptom===k?T.lime:T.border}`,textAlign:"left",color:symptom===k?T.lime:T.text,fontWeight:600,fontSize:12,transition:"all .15s",borderRadius:8}}>
                {SYMPTOM_DB[k].title}
              </button>
            ))}
          </div>
          <div style={{flex:1,overflowY:"auto"}}>
            {!result
              ? <div className="card" style={{height:"100%",display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",gap:10,color:T.muted}}><div style={{fontSize:40}}>⌬</div><div style={{fontSize:13}}>Select a symptom to view diagnostic procedure</div></div>
              : (
                <div style={{display:"flex",flexDirection:"column",gap:12}} className="fade">
                  <div className="card" style={{padding:20}}>
                    <div style={{fontWeight:800,fontSize:18,marginBottom:4}}>{result.title}</div>
                    {result.safetyNote && (
                      <div style={{background:T.redBg,border:`1px solid ${T.red}40`,borderRadius:6,padding:"10px 14px",fontSize:12,color:T.red,fontWeight:700,marginTop:10}}>⚠ {result.safetyNote}</div>
                    )}
                  </div>
                  {result.checks.map((check,i)=>(
                    <div key={i} className="card" style={{padding:18}}>
                      <div style={{fontWeight:800,fontSize:13,color:T.lime,marginBottom:12}}>◈ {check.system}</div>
                      <div style={{display:"flex",flexDirection:"column",gap:7}}>
                        {check.items.map((item,j)=>(
                          <div key={j} style={{display:"flex",gap:10,fontSize:13,padding:"7px 10px",background:T.surface,borderRadius:6}}>
                            <span style={{color:T.muted,fontFamily:"'DM Mono',monospace",fontSize:11,flexShrink:0,marginTop:1}}>{String(j+1).padStart(2,"0")}</span>
                            <span style={{color:T.muted3,lineHeight:1.5}}>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                  <div className="card" style={{padding:18}}>
                    <div style={{fontWeight:800,fontSize:12,letterSpacing:1,color:T.muted,marginBottom:12}}>TOOLS REQUIRED</div>
                    <div style={{display:"flex",flexWrap:"wrap",gap:7}}>
                      {result.tools.map((t,i)=><span key={i} className="tag" style={{background:T.cyanBg,color:T.cyan,border:`1px solid ${T.cyan}20`,fontSize:11,padding:"5px 12px"}}>{t}</span>)}
                    </div>
                  </div>
                  <div style={{padding:"12px 16px",background:T.limeBg,border:`1px solid ${T.limeBr}`,borderRadius:8,fontSize:12,color:T.muted3}}>
                    💡 Need deeper analysis? Switch to <strong style={{color:T.lime}}>AI Diagnostic Chat</strong> and describe the exact symptoms for a Claude-powered diagnosis.
                  </div>
                </div>
              )
            }
          </div>
        </div>
      )}

      {/* AI CHAT MODE */}
      {mode==="ai" && (
        <div style={{display:"flex",flexDirection:"column",flex:1,overflow:"hidden",gap:10}}>
          {/* Vehicle context */}
          <div style={{display:"flex",gap:10,alignItems:"center",flexShrink:0}}>
            <div style={{flex:1}}>
              <input className="inp" placeholder="Vehicle context (optional): e.g. 2019 VW Polo 1.2 TSI, 95,000km, full service history" value={vehicleCtx} onChange={e=>setVehicleCtx(e.target.value)} style={{fontSize:12}}/>
            </div>
          </div>

          {/* CHAT */}
          <div style={{flex:1,overflowY:"auto",display:"flex",flexDirection:"column",gap:12,padding:4}}>
            {aiChat.length===0 && (
              <div style={{padding:24,textAlign:"center"}}>
                <div style={{fontSize:40,marginBottom:16}}>🤖</div>
                <div style={{fontWeight:800,fontSize:16,marginBottom:8}}>AMech AI Diagnostic Assistant</div>
                <div style={{fontSize:13,color:T.muted,maxWidth:480,margin:"0 auto",lineHeight:1.7,marginBottom:20}}>Powered by Claude. Describe the vehicle symptom and I'll give you a structured diagnostic path — probable causes, checks, tools, and SA repair cost estimates.</div>
                <div style={{display:"flex",flexWrap:"wrap",gap:8,justifyContent:"center"}}>
                  {["Car cranks but won't start","White smoke from exhaust","Rough idle and misfires","Grinding noise from brakes","Transmission slipping","ABS light on after pothole"].map(s=>(
                    <button key={s} className="btn btn-ghost" style={{fontSize:11}} onClick={()=>sendToAI(s)}>{s}</button>
                  ))}
                </div>
              </div>
            )}
            {aiChat.map((msg,i)=>(
              <div key={i} style={{display:"flex",justifyContent:msg.role==="user"?"flex-end":"flex-start"}}>
                <div style={{maxWidth:"82%",background:msg.role==="user"?T.lime:T.card,color:msg.role==="user"?T.bg:T.text,padding:"12px 16px",borderRadius:msg.role==="user"?"12px 12px 2px 12px":"12px 12px 12px 2px",fontSize:13,lineHeight:1.7,border:msg.role==="assistant"?`1px solid ${T.border}`:"none",whiteSpace:"pre-wrap"}}>
                  {msg.content}
                </div>
              </div>
            ))}
            {aiLoading && (
              <div style={{display:"flex",justifyContent:"flex-start"}}>
                <div style={{background:T.card,border:`1px solid ${T.border}`,padding:"12px 16px",borderRadius:"12px 12px 12px 2px",display:"flex",gap:6,alignItems:"center"}}>
                  {[0,1,2].map(i=><div key={i} style={{width:6,height:6,borderRadius:"50%",background:T.lime,animation:`pulse 1s ${i*.2}s infinite`}}/>)}
                </div>
              </div>
            )}
            <div ref={bottomRef}/>
          </div>

          {/* INPUT */}
          <div style={{display:"flex",gap:10,flexShrink:0}}>
            <input className="inp" placeholder="Describe the problem... e.g. 'VW Polo 1.2 TSI rattles on cold start, clears after 30 seconds'" value={aiInput} onChange={e=>setAiInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&!e.shiftKey&&sendToAI(aiInput)} style={{flex:1}}/>
            <button className="btn btn-lime" onClick={()=>sendToAI(aiInput)} disabled={aiLoading||!aiInput.trim()} style={{flexShrink:0}}>Send →</button>
          </div>
          <div style={{fontSize:10,color:T.muted,textAlign:"center"}}>Powered by Claude (Anthropic) · Not a substitute for professional diagnosis · Always verify physically</div>
        </div>
      )}

      {/* OBD MODE */}
      {mode==="obd" && (
        <div style={{maxWidth:660,flex:1}}>
          <div style={{display:"flex",gap:10,marginBottom:20}}>
            <input className="inp" placeholder="Enter code: P0300, C0035, U0100..." value={obdCode} onChange={e=>setObdCode(e.target.value.toUpperCase())} onKeyDown={e=>e.key==="Enter"&&lookupSymptom(obdCode)} style={{flex:1,fontSize:18,letterSpacing:3,fontFamily:"'DM Mono',monospace"}}/>
            <button className="btn btn-lime" style={{padding:"10px 24px"}} onClick={()=>sendToAI(`Explain OBD2 code ${obdCode} and give me a full diagnostic procedure and likely causes.`)}>
              AI Diagnose →
            </button>
          </div>
          <div style={{fontSize:12,color:T.muted,marginBottom:16}}>Enter any OBD2 code to get an AI-powered diagnosis with South African context. Click "AI Diagnose" and it will switch to chat mode with a full explanation.</div>
          <div className="card" style={{padding:18}}>
            <div style={{fontWeight:800,fontSize:12,letterSpacing:1,color:T.muted,marginBottom:14}}>COMMON CODE QUICK-LAUNCH</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:7}}>
              {["P0300","P0301","P0420","P0171","P0440","P0455","P0700","C0035","U0100","P0100","P0113","P0174"].map(k=>(
                <button key={k} onClick={()=>{setObdCode(k);setMode("ai");sendToAI(`Diagnose OBD2 code ${k} — give me probable causes, diagnostic steps, and typical repair cost in South African Rands.`);}}
                  style={{padding:"6px 13px",borderRadius:6,background:T.surface,border:`1px solid ${T.border2}`,color:T.muted3,fontSize:12,fontFamily:"'DM Mono',monospace",cursor:"pointer",transition:"all .15s"}}
                  onMouseEnter={e=>{e.currentTarget.style.borderColor=T.lime;e.currentTarget.style.color=T.lime;}}
                  onMouseLeave={e=>{e.currentTarget.style.borderColor=T.border2;e.currentTarget.style.color=T.muted3;}}>
                  {k}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
//  WORKSHOP OS — Job cards, vehicles, invoices, payroll
// ─────────────────────────────────────────────────────────────
function WorkshopOS({jobs,setJobs,vehicles,setVehicles,orders,setOrders,staff,setStaff,ts,setTs,user,showToast,setModal}){
  const[tab,setTab]=useState("jobs");
  const TABS=[["jobs","Job Cards"],["vehicles","Vehicles"],["payroll","Payroll"]];
  return(
    <div style={{display:"flex",flexDirection:"column",gap:14,height:"calc(100vh - 130px)"}}>
      <div style={{display:"flex",gap:0,background:T.card,border:`1px solid ${T.border}`,borderRadius:8,overflow:"hidden",flexShrink:0}}>
        {TABS.map(([k,l],i)=>(
          <button key={k} onClick={()=>setTab(k)} style={{flex:1,padding:"11px 8px",background:tab===k?T.limeBg:"transparent",color:tab===k?T.lime:T.muted,border:"none",borderRight:i<TABS.length-1?`1px solid ${T.border}`:"none",cursor:"pointer",fontSize:12,fontWeight:700,fontFamily:"'Syne',sans-serif",transition:"all .15s"}}>{l}</button>
        ))}
      </div>
      <div style={{flex:1,overflow:"auto"}}>
        {tab==="jobs"     && <JobsPanel jobs={jobs} setJobs={setJobs} vehicles={vehicles} showToast={showToast} setModal={setModal} user={user}/>}
        {tab==="vehicles" && <VehiclesPanel vehicles={vehicles} setVehicles={setVehicles} jobs={jobs} showToast={showToast}/>}
        {tab==="payroll"  && <PayrollPanel staff={staff} setStaff={setStaff} jobs={jobs} ts={ts} setTs={setTs} showToast={showToast} user={user}/>}
      </div>
    </div>
  );
}

function JobsPanel({jobs,setJobs,vehicles,showToast,setModal,user}){
  const[showNew,setShowNew]=useState(false);
  const[filter,setFilter]=useState("all");
  const[f,sF]=useState({reg:"",make:"Toyota",model:"",year:"",customer:"",phone:"",date:today(),description:"",items:[],status:"open"});
  const STAGES=["open","in_progress","completed","invoiced"];
  const filtered=jobs.filter(j=>filter==="all"||j.status===filter);

  const save=()=>{
    if(!f.reg||!f.customer)return showToast("Reg and customer required","warn");
    const sub=f.items.reduce((s,i)=>s+i.retail*i.qty,0);
    setJobs(prev=>[...prev,{...f,id:genId("J"),createdAt:today(),subtotal:sub,vat:sub*.15,total:sub*1.15}]);
    sF({reg:"",make:"Toyota",model:"",year:"",customer:"",phone:"",date:today(),description:"",items:[],status:"open"});
    setShowNew(false);showToast("Job created!");
  };

  const advance=(id)=>{
    const j=jobs.find(x=>x.id===id);
    const next=STAGES[STAGES.indexOf(j.status)+1];
    if(!next)return;
    if(next==="invoiced"){setJobs(prev=>prev.map(x=>x.id===id?{...x,status:next,invoiceDate:today(),invoiceNum:"INV-"+genId()}:x));}
    else setJobs(prev=>prev.map(x=>x.id===id?{...x,status:next}:x));
    showToast(`→ ${next.replace("_"," ")}`);
  };

  const getPDF=async(job)=>{
    if(!window.jspdf){await new Promise((res,rej)=>{const s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";s.onload=res;s.onerror=rej;document.head.appendChild(s);});}
    const{jsPDF}=window.jspdf;
    const doc=new jsPDF({unit:"mm",format:"a4"});const W=210,M=18;
    doc.setFillColor(184,245,66);doc.rect(0,0,W,32,"F");
    doc.setTextColor(6,6,10);doc.setFont("helvetica","bold");doc.setFontSize(20);doc.text("▲MECH",M,14);
    doc.setFontSize(8);doc.setFont("helvetica","normal");doc.text("Workshop Intelligence · Built by Business Hustle",M,21);doc.text(user.workshop,M,27);
    doc.setFontSize(14);doc.setFont("helvetica","bold");doc.text("TAX INVOICE",W-M,14,{align:"right"});
    doc.setFontSize(9);doc.setFont("helvetica","normal");doc.text(job.invoiceNum||"INV-"+job.id,W-M,21,{align:"right"});doc.text("Date: "+fmtDate(job.invoiceDate||today()),W-M,27,{align:"right"});
    let y=44;
    doc.setFillColor(245,246,250);doc.rect(M,y-4,W-M*2,26,"F");
    doc.setFont("helvetica","bold");doc.setFontSize(11);doc.setTextColor(15,15,20);doc.text(job.customer||"",M+4,y+5);
    doc.setFont("helvetica","normal");doc.setFontSize(9);doc.setTextColor(80,80,100);doc.text(job.phone||"",M+4,y+12);
    doc.setFont("helvetica","bold");doc.setFontSize(11);doc.setTextColor(15,15,20);doc.text(job.reg||"",W/2+10,y+5);
    doc.setFont("helvetica","normal");doc.setFontSize(9);doc.setTextColor(80,80,100);doc.text(`${job.year||""} ${job.make||""} ${job.model||""}`.trim(),W/2+10,y+12);
    y+=34;
    if(job.description){const lines=doc.splitTextToSize(job.description,W-M*2);doc.setTextColor(100,100,120);doc.text(lines,M,y);y+=lines.length*5+8;}
    doc.setFillColor(15,15,20);doc.rect(M,y,W-M*2,9,"F");
    doc.setTextColor(184,245,66);doc.setFont("helvetica","bold");doc.setFontSize(8);
    doc.text("DESCRIPTION",M+3,y+6);doc.text("QTY",M+110,y+6);doc.text("UNIT",M+130,y+6);doc.text("AMOUNT",W-M-2,y+6,{align:"right"});
    y+=11;
    (job.items||[]).forEach((item,idx)=>{
      if(idx%2===1){doc.setFillColor(248,249,252);doc.rect(M,y-2,W-M*2,9,"F");}
      doc.setTextColor(20,20,20);doc.setFont("helvetica","bold");doc.setFontSize(9);doc.text((item.name||"").slice(0,44),M+3,y+4);
      doc.setFont("helvetica","normal");doc.setTextColor(20,20,20);doc.text(`${item.qty}`,M+110,y+4);doc.text(fmtZAR(item.retail),M+130,y+4);doc.text(fmtZAR(item.retail*item.qty),W-M-2,y+4,{align:"right"});y+=9;
    });
    y+=5;doc.setDrawColor(220,221,235);doc.line(M,y,W-M,y);y+=7;
    [["Subtotal (excl. VAT)",fmtZAR(job.subtotal||0)],["VAT @ 15%",fmtZAR(job.vat||0)]].forEach(([l,v])=>{doc.setFont("helvetica","normal");doc.setFontSize(9);doc.setTextColor(90,90,110);doc.text(l,W-M-52,y);doc.text(v,W-M,y,{align:"right"});y+=7;});
    doc.setFillColor(184,245,66);doc.rect(W-M-70,y-4,70,12,"F");doc.setTextColor(6,6,10);doc.setFont("helvetica","bold");doc.setFontSize(11);doc.text("TOTAL DUE",W-M-68,y+5);doc.text(fmtZAR(job.total||0),W-M-2,y+5,{align:"right"});
    doc.setTextColor(160,162,190);doc.setFont("helvetica","normal");doc.setFontSize(8);doc.text("▲MECH · Workshop Intelligence · Built by Business Hustle · hustleportal.online",W/2,284,{align:"center"});
    doc.save(`${job.invoiceNum||"INV-"+job.id}.pdf`);showToast("Invoice PDF downloaded!");
  };

  const stageCol=s=>({open:T.muted2,in_progress:T.lime,completed:T.green,invoiced:T.cyan})[s]||T.muted;

  return(
    <div style={{display:"flex",flexDirection:"column",gap:12}}>
      <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
        {["all",...STAGES].map(s=>(
          <button key={s} className="btn" onClick={()=>setFilter(s)} style={{background:filter===s?T.limeBg:"transparent",color:filter===s?T.lime:T.muted,border:`1px solid ${filter===s?T.limeBr:T.border}`,fontSize:11,padding:"6px 12px"}}>
            {s==="all"?"All":s.replace("_"," ")} <span style={{opacity:.6,marginLeft:2}}>{s==="all"?jobs.length:jobs.filter(j=>j.status===s).length}</span>
          </button>
        ))}
        <button className="btn btn-lime" style={{marginLeft:"auto"}} onClick={()=>setShowNew(true)}>+ New Job Card</button>
      </div>

      {filtered.map(j=>{
        const col=stageCol(j.status);
        const next=STAGES[STAGES.indexOf(j.status)+1];
        return(
          <div key={j.id} className="card" style={{padding:"13px 16px",borderLeft:`3px solid ${col}`}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div style={{flex:1}}>
                <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
                  <span style={{fontFamily:"'DM Mono',monospace",fontWeight:700,color:T.lime,fontSize:12}}>{j.reg}</span>
                  <span style={{fontSize:12,color:T.muted2}}>{j.make} {j.model}</span>
                  <span className="tag" style={{background:col+"18",color:col}}>{j.status.replace("_"," ")}</span>
                </div>
                <div style={{fontSize:11,color:T.muted,marginTop:3}}>{j.customer} · {fmtDate(j.date)}</div>
                {j.description&&<div style={{fontSize:12,color:T.muted3,marginTop:4}}>{j.description.slice(0,70)}{j.description.length>70?"…":""}</div>}
              </div>
              <div style={{display:"flex",alignItems:"center",gap:10,flexShrink:0,marginLeft:12}}>
                <span style={{fontFamily:"'DM Mono',monospace",fontWeight:700,fontSize:13,color:T.green}}>{fmtZAR(j.total||0)}</span>
                <div style={{display:"flex",gap:6}}>
                  {next && <button className="btn btn-lime" style={{fontSize:11,padding:"6px 12px"}} onClick={()=>advance(j.id)}>→ {next.replace("_"," ")}</button>}
                  {(j.status==="completed"||j.status==="invoiced") && <button className="btn btn-ghost" style={{fontSize:11,padding:"6px 10px"}} onClick={()=>getPDF(j)}>⬇ PDF</button>}
                  <button className="btn btn-red" style={{fontSize:11,padding:"6px 10px"}} onClick={()=>{setJobs(jobs.filter(x=>x.id!==j.id));showToast("Job deleted");}}>×</button>
                </div>
              </div>
            </div>
          </div>
        );
      })}
      {filtered.length===0&&<div className="card" style={{padding:50,textAlign:"center",color:T.muted}}><div style={{fontSize:36,marginBottom:8}}>⟶</div><div>No jobs found. Create one above.</div></div>}

      {showNew&&(
        <div className="overlay" onClick={()=>setShowNew(false)}>
          <div className="card fade" style={{padding:28,width:500,maxHeight:"88vh",overflowY:"auto"}} onClick={e=>e.stopPropagation()}>
            <div style={{fontWeight:800,fontSize:16,marginBottom:18}}>New Job Card</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
              {[["Registration *","reg","GP 123 456"],["Customer *","customer","Full name"],["Phone","phone","Cell"],["Year","year","2020"]].map(([l,k,p])=>(
                <div key={k}><span className="lbl">{l}</span><input className="inp" placeholder={p} value={f[k]} onChange={e=>sF({...f,[k]:k==="reg"?e.target.value.toUpperCase():e.target.value})}/></div>
              ))}
              <div><span className="lbl">Make</span><select className="sel" value={f.make} onChange={e=>sF({...f,make:e.target.value,model:""})}>{Object.keys(MAKES).map(m=><option key={m}>{m}</option>)}</select></div>
              <div><span className="lbl">Model</span><select className="sel" value={f.model} onChange={e=>sF({...f,model:e.target.value})}><option value="">— Select —</option>{(MAKES[f.make]||[]).map(m=><option key={m}>{m}</option>)}</select></div>
              <div><span className="lbl">Date</span><input className="inp" type="date" value={f.date} onChange={e=>sF({...f,date:e.target.value})}/></div>
            </div>
            <div style={{marginTop:12}}><span className="lbl">Job Description</span><textarea className="inp" placeholder="What needs to be done?" value={f.description} onChange={e=>sF({...f,description:e.target.value})}/></div>
            <div style={{display:"flex",gap:10,marginTop:18}}>
              <button className="btn btn-lime" onClick={save} style={{flex:1}}>Create Job Card</button>
              <button className="btn btn-ghost" onClick={()=>setShowNew(false)} style={{flex:1}}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function VehiclesPanel({vehicles,setVehicles,jobs,showToast}){
  const[showAdd,setShowAdd]=useState(false);
  const[sel,setSel]=useState(null);
  const[f,sF]=useState({reg:"",make:"Toyota",model:"",year:"",owner:"",phone:"",vin:"",mileage:""});

  const save=()=>{
    if(!f.reg||!f.owner)return showToast("Reg and owner required","warn");
    setVehicles(p=>[...p,{...f,id:genId("V"),addedDate:today()}]);
    sF({reg:"",make:"Toyota",model:"",year:"",owner:"",phone:"",vin:"",mileage:""});
    setShowAdd(false);showToast("Vehicle saved!");
  };

  return(
    <div style={{display:"flex",gap:14,height:"100%"}}>
      <div style={{width:260,display:"flex",flexDirection:"column",gap:8,flexShrink:0}}>
        <button className="btn btn-lime" onClick={()=>setShowAdd(true)} style={{width:"100%"}}>+ Add Vehicle</button>
        {vehicles.map(v=>(
          <div key={v.id} className="card" onClick={()=>setSel(v)} style={{padding:"11px 13px",cursor:"pointer",borderColor:sel?.id===v.id?T.lime:T.border}}>
            <div style={{fontFamily:"'DM Mono',monospace",fontWeight:700,fontSize:12,color:T.lime}}>{v.reg}</div>
            <div style={{fontSize:12,fontWeight:700,marginTop:2}}>{v.year} {v.make} {v.model}</div>
            <div style={{fontSize:11,color:T.muted,marginTop:2}}>{v.owner} · {jobs.filter(j=>j.reg===v.reg).length} jobs</div>
          </div>
        ))}
        {vehicles.length===0&&<div style={{textAlign:"center",padding:"30px 0",color:T.muted,fontSize:12}}>No vehicles yet</div>}
      </div>
      <div style={{flex:1,overflowY:"auto"}}>
        {!sel
          ? <div className="card" style={{height:"100%",display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",gap:8,color:T.muted}}><div style={{fontSize:36}}>◻</div><div style={{fontSize:13}}>Select a vehicle</div></div>
          : (
            <div style={{display:"flex",flexDirection:"column",gap:12}}>
              <div className="card" style={{padding:20}}>
                <div style={{fontFamily:"'DM Mono',monospace",fontWeight:800,fontSize:20,color:T.lime}}>{sel.reg}</div>
                <div style={{fontWeight:700,fontSize:16,marginTop:4}}>{sel.year} {sel.make} {sel.model}</div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginTop:16}}>
                  {[["Owner",sel.owner],["Phone",sel.phone||"—"],["VIN",sel.vin||"—"],["Mileage",sel.mileage?`${Number(sel.mileage).toLocaleString()} km`:"—"]].map(([l,v])=>(
                    <div key={l}><span className="lbl">{l}</span><div style={{fontSize:13,fontWeight:700}}>{v}</div></div>
                  ))}
                </div>
                <button className="btn btn-red" style={{marginTop:14,fontSize:11}} onClick={()=>{setVehicles(vehicles.filter(v=>v.id!==sel.id));setSel(null);showToast("Removed");}}>🗑 Remove Vehicle</button>
              </div>
              <div className="card" style={{padding:18}}>
                <div style={{fontWeight:800,fontSize:12,letterSpacing:1,color:T.muted,marginBottom:12}}>SERVICE HISTORY</div>
                {jobs.filter(j=>j.reg===sel.reg).length===0
                  ? <div style={{fontSize:12,color:T.muted}}>No jobs recorded</div>
                  : <table className="tbl" style={{width:"100%",borderCollapse:"collapse"}}>
                      <thead><tr><th>Job</th><th>Date</th><th>Description</th><th style={{textAlign:"right"}}>Total</th></tr></thead>
                      <tbody>{jobs.filter(j=>j.reg===sel.reg).map(j=>(
                        <tr key={j.id}><td><span className="mono" style={{fontSize:11,color:T.lime}}>{j.id}</span></td><td style={{fontSize:11}}>{fmtDate(j.date)}</td><td style={{fontSize:12}}>{(j.description||"").slice(0,50)}</td><td style={{textAlign:"right",fontFamily:"'DM Mono',monospace",fontWeight:700,fontSize:12}}>{fmtZAR(j.total||0)}</td></tr>
                      ))}</tbody>
                    </table>
                }
              </div>
            </div>
          )
        }
      </div>
      {showAdd&&(
        <div className="overlay" onClick={()=>setShowAdd(false)}>
          <div className="card fade" style={{padding:26,width:460}} onClick={e=>e.stopPropagation()}>
            <div style={{fontWeight:800,fontSize:16,marginBottom:18}}>Add Vehicle</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
              {[["Registration *","reg","GP 123 456"],["Year","year","2020"],["Owner *","owner","Name"],["Phone","phone","Cell"],["VIN","vin","17 chars"],["Mileage","mileage","km"]].map(([l,k,p])=>(
                <div key={k}><span className="lbl">{l}</span><input className="inp" placeholder={p} value={f[k]} onChange={e=>sF({...f,[k]:e.target.value})}/></div>
              ))}
              <div><span className="lbl">Make</span><select className="sel" value={f.make} onChange={e=>sF({...f,make:e.target.value,model:""})}>{Object.keys(MAKES).map(m=><option key={m}>{m}</option>)}</select></div>
              <div><span className="lbl">Model</span><select className="sel" value={f.model} onChange={e=>sF({...f,model:e.target.value})}><option value="">—</option>{(MAKES[f.make]||[]).map(m=><option key={m}>{m}</option>)}</select></div>
            </div>
            <div style={{display:"flex",gap:10,marginTop:18}}>
              <button className="btn btn-lime" onClick={save} style={{flex:1}}>Save Vehicle</button>
              <button className="btn btn-ghost" onClick={()=>setShowAdd(false)} style={{flex:1}}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PayrollPanel({staff,setStaff,jobs,ts,setTs,showToast,user}){
  const[showAdd,setShowAdd]=useState(false);
  const[period,setPeriod]=useState(new Date().toISOString().slice(0,7));
  const[f,sF]=useState({name:"",role:"Technician",rate:"",rateType:"hourly",idNum:"",bankAcc:"",bank:""});

  const addStaff=()=>{if(!f.name||!f.rate)return showToast("Name and rate required","warn");setStaff(p=>[...p,{...f,id:genId("S"),joinDate:today()}]);sF({name:"",role:"Technician",rate:"",rateType:"hourly",idNum:"",bankAcc:"",bank:""});setShowAdd(false);showToast("Staff added!");};
  const getH=id=>ts[`${id}_${period}`]||0;
  const setH=(id,v)=>setTs(p=>({...p,[`${id}_${period}`]:+v}));
  const calcPay=s=>{const h=getH(s.id),r=+s.rate;if(s.rateType==="monthly")return r;if(s.rateType==="daily")return r*Math.round(h/8);return r*h;};
  const total=staff.reduce((s,e)=>s+calcPay(e),0);

  const getPayslip=async(emp)=>{
    if(!window.jspdf){await new Promise((res,rej)=>{const s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";s.onload=res;s.onerror=rej;document.head.appendChild(s);});}
    const{jsPDF}=window.jspdf;const doc=new jsPDF({unit:"mm",format:"a4"});const W=210,M=18;
    doc.setFillColor(184,245,66);doc.rect(0,0,W,28,"F");doc.setTextColor(6,6,10);doc.setFont("helvetica","bold");doc.setFontSize(16);doc.text("▲MECH PAYSLIP",M,12);doc.setFontSize(8);doc.setFont("helvetica","normal");doc.text(user.workshop+" · Period: "+period,M,20);doc.text("Generated: "+fmtDate(today()),W-M,20,{align:"right"});
    let y=38;doc.setFillColor(245,246,250);doc.rect(M,y-4,W-M*2,24,"F");doc.setFont("helvetica","bold");doc.setFontSize(13);doc.setTextColor(15,15,20);doc.text(emp.name,M+4,y+5);doc.setFont("helvetica","normal");doc.setFontSize(9);doc.setTextColor(80,80,100);doc.text("Role: "+emp.role,M+4,y+13);doc.text("ID: "+(emp.idNum||"—"),M+4,y+19);doc.text("Bank: "+(emp.bank||"—")+" · "+( emp.bankAcc||"—"),W-M-4,y+5,{align:"right"});
    y+=32;const h=getH(emp.id),g=calcPay(emp),uif=g*.01,net=g-uif;
    doc.setFillColor(15,15,20);doc.rect(M,y,W-M*2,9,"F");doc.setTextColor(184,245,66);doc.setFont("helvetica","bold");doc.setFontSize(8);doc.text("DESCRIPTION",M+3,y+6);doc.text("AMOUNT",W-M-3,y+6,{align:"right"});y+=11;
    [[emp.rateType==="monthly"?"Monthly Salary":emp.rateType==="daily"?`Daily (${Math.round(h/8)} days × R${emp.rate})`:` Hourly (${h} hrs × R${emp.rate})`,fmtZAR(g)],["UIF Deduction (1%)","-"+fmtZAR(uif)]].forEach(([l,v],i)=>{if(i%2===1){doc.setFillColor(248,249,252);doc.rect(M,y-2,W-M*2,9,"F");}doc.setTextColor(20,20,20);doc.setFont("helvetica","normal");doc.setFontSize(9);doc.text(l,M+3,y+4);doc.text(v,W-M-3,y+4,{align:"right"});y+=9;});
    y+=4;doc.setFillColor(184,245,66);doc.rect(M,y,W-M*2,12,"F");doc.setTextColor(6,6,10);doc.setFont("helvetica","bold");doc.setFontSize(12);doc.text("NET PAY",M+3,y+8);doc.text(fmtZAR(net),W-M-3,y+8,{align:"right"});
    doc.setTextColor(160,162,190);doc.setFont("helvetica","normal");doc.setFontSize(8);doc.text("▲MECH · Built by Business Hustle · hustleportal.online",W/2,284,{align:"center"});
    doc.save(`Payslip-${emp.name.replace(/ /g,"_")}-${period}.pdf`);showToast("Payslip downloaded!");
  };

  return(
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <div style={{display:"flex",gap:10,alignItems:"flex-end"}}>
        <div><span className="lbl">Pay Period</span><input className="inp" type="month" value={period} onChange={e=>setPeriod(e.target.value)} style={{width:180}}/></div>
        <button className="btn btn-lime" onClick={()=>setShowAdd(true)} style={{marginLeft:"auto"}}>+ Add Staff</button>
      </div>
      {staff.length===0
        ? <div className="card" style={{padding:50,textAlign:"center",color:T.muted}}><div style={{fontSize:32,marginBottom:8}}>👷</div><div>No staff added</div></div>
        : <div className="card" style={{overflow:"hidden"}}>
            <table className="tbl" style={{width:"100%",borderCollapse:"collapse"}}>
              <thead><tr><th>Name</th><th>Role</th><th>Rate</th><th>Hours</th><th style={{textAlign:"right"}}>Gross</th><th style={{textAlign:"right"}}>Net Pay</th><th/></tr></thead>
              <tbody>
                {staff.map(emp=>{const h=getH(emp.id),g=calcPay(emp),net=g*.99;return(
                  <tr key={emp.id}>
                    <td><div style={{fontWeight:700}}>{emp.name}</div><div style={{fontSize:10,color:T.muted}}>{emp.bank?`${emp.bank} · ${emp.bankAcc}`:"No banking"}</div></td>
                    <td><span className="tag" style={{background:T.border2,color:T.muted3}}>{emp.role}</span></td>
                    <td style={{fontSize:12}}>{fmtZAR(emp.rate)}/{emp.rateType==="hourly"?"hr":emp.rateType==="daily"?"day":"mo"}</td>
                    <td>{emp.rateType==="monthly"?<span style={{color:T.muted,fontSize:12}}>Salaried</span>:<input type="number" value={h} min={0} onChange={e=>setH(emp.id,e.target.value)} style={{width:65,background:T.surface,border:`1px solid ${T.border}`,color:T.text,borderRadius:4,padding:"5px 8px",fontSize:12}}/>}</td>
                    <td style={{textAlign:"right",fontFamily:"'DM Mono',monospace",fontWeight:700}}>{fmtZAR(g)}</td>
                    <td style={{textAlign:"right",fontFamily:"'DM Mono',monospace",fontWeight:800,color:T.green,fontSize:14}}>{fmtZAR(net)}</td>
                    <td><div style={{display:"flex",gap:5}}><button className="btn btn-ghost" style={{fontSize:11,padding:"5px 9px"}} onClick={()=>getPayslip(emp)}>⬇ Payslip</button><button className="btn btn-red" style={{fontSize:11,padding:"5px 9px"}} onClick={()=>{setStaff(staff.filter(s=>s.id!==emp.id));showToast("Removed");}}>×</button></div></td>
                  </tr>
                );})}
              </tbody>
              <tfoot><tr style={{background:T.surface}}><td colSpan={4} style={{padding:12,fontWeight:800,fontSize:13}}>TOTAL — {period}</td><td style={{textAlign:"right",fontFamily:"'DM Mono',monospace",fontWeight:700,padding:12}}>{fmtZAR(total)}</td><td style={{textAlign:"right",fontFamily:"'DM Mono',monospace",fontWeight:800,color:T.green,fontSize:14,padding:12}}>{fmtZAR(total*.99)}</td><td/></tr></tfoot>
            </table>
          </div>
      }
      {showAdd&&(
        <div className="overlay" onClick={()=>setShowAdd(false)}>
          <div className="card fade" style={{padding:26,width:440}} onClick={e=>e.stopPropagation()}>
            <div style={{fontWeight:800,fontSize:16,marginBottom:18}}>Add Staff Member</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
              <div><span className="lbl">Full Name *</span><input className="inp" placeholder="Name" value={f.name} onChange={e=>sF({...f,name:e.target.value})}/></div>
              <div><span className="lbl">Role</span><select className="sel" value={f.role} onChange={e=>sF({...f,role:e.target.value})}>{["Technician","Master Tech","Apprentice","Service Advisor","Foreman","Cleaner"].map(r=><option key={r}>{r}</option>)}</select></div>
              <div><span className="lbl">Rate (R) *</span><input className="inp" type="number" value={f.rate} onChange={e=>sF({...f,rate:e.target.value})}/></div>
              <div><span className="lbl">Rate Type</span><select className="sel" value={f.rateType} onChange={e=>sF({...f,rateType:e.target.value})}><option value="hourly">Per Hour</option><option value="daily">Per Day</option><option value="monthly">Monthly</option></select></div>
              <div><span className="lbl">SA ID Number</span><input className="inp" placeholder="13-digit ID" value={f.idNum} onChange={e=>sF({...f,idNum:e.target.value})}/></div>
              <div><span className="lbl">Bank</span><select className="sel" value={f.bank} onChange={e=>sF({...f,bank:e.target.value})}><option value="">— Select —</option>{["FNB","Standard Bank","ABSA","Nedbank","Capitec","TymeBank","African Bank"].map(b=><option key={b}>{b}</option>)}</select></div>
              <div style={{gridColumn:"span 2"}}><span className="lbl">Account Number</span><input className="inp" placeholder="Account number" value={f.bankAcc} onChange={e=>sF({...f,bankAcc:e.target.value})}/></div>
            </div>
            <div style={{display:"flex",gap:10,marginTop:18}}>
              <button className="btn btn-lime" onClick={addStaff} style={{flex:1}}>Add Staff</button>
              <button className="btn btn-ghost" onClick={()=>setShowAdd(false)} style={{flex:1}}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
//  SMART PARTS — Parts matching engine
// ─────────────────────────────────────────────────────────────
function SmartParts({orders,setOrders,showToast}){
  const[query,setQuery]=useState("");
  const[aiResult,setAiResult]=useState("");
  const[loading,setLoading]=useState(false);
  const[cart,setCart]=useState([]);
  const[showOrder,setShowOrder]=useState(false);
  const[oForm,setOForm]=useState({supplier:"AutoZone",urgency:"standard",notes:""});

  const searchParts=async()=>{
    if(!query.trim())return;
    setLoading(true);setAiResult("");
    try{
      const resp=await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          model:"claude-sonnet-4-20250514",
          max_tokens:1000,
          messages:[{role:"user",content:`You are a South African automotive parts expert for AMech workshop software.

The mechanic is searching for: "${query}"

Respond with:
1. **PART IDENTIFICATION** — confirm exact part name and application
2. **OEM PART NUMBER** — manufacturer part number if known
3. **QUALITY AFTERMARKET OPTIONS** — list 3 quality alternatives (Bosch, NGK, Gates, Mann, Mahle, INA, Pierburg, etc)
4. **PRICE RANGE (South Africa)** — realistic retail prices in ZAR (R)
5. **FITMENT NOTES** — any important fitment or compatibility notes
6. **INSTALL TIPS** — 2-3 key tips for installation

Keep it practical and structured. South African context. Be specific with rand prices.`}]
        })
      });
      const data=await resp.json();
      setAiResult(data.content?.map(c=>c.text||"").join("\n")||"No result.");
    }catch(e){setAiResult("Connection error. Check network.");}
    setLoading(false);
  };

  const addToCart=(name,price)=>setCart(prev=>[...prev,{id:genId("P"),name,retail:price,cost:Math.round(price*.55),qty:1,cat:"Parts",sku:"AMECH",supplier:oForm.supplier}]);

  const placeOrder=()=>{
    if(!cart.length)return showToast("Cart is empty","warn");
    const eta=new Date();eta.setDate(eta.getDate()+(oForm.urgency==="urgent"?1:oForm.urgency==="express"?2:4));
    setOrders(prev=>[...prev,{id:genId("ORD"),parts:cart,supplier:oForm.supplier,notes:oForm.notes,urgency:oForm.urgency,status:"pending",orderDate:today(),eta:eta.toISOString().split("T")[0],total:cart.reduce((s,c)=>s+c.cost*c.qty,0)}]);
    setCart([]);setShowOrder(false);showToast("Order placed!");
  };

  const activeOrders=orders.filter(o=>!["delivered","cancelled"].includes(o.status));
  const updateOrderSt=(id,status)=>{setOrders(prev=>prev.map(o=>o.id===id?{...o,status}:o));showToast("Order updated");};

  return(
    <div style={{display:"flex",flexDirection:"column",gap:16}}>
      {/* SEARCH */}
      <div className="card" style={{padding:20,position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",right:-30,top:-30,width:160,height:160,background:`radial-gradient(${T.lime}06,transparent 70%)`,pointerEvents:"none"}}/>
        <div style={{fontWeight:800,fontSize:15,marginBottom:4}}>⊕ Smart Parts Search</div>
        <div style={{fontSize:12,color:T.muted,marginBottom:16}}>AI-powered parts identification and compatibility matching for SA vehicles</div>
        <div style={{display:"flex",gap:10}}>
          <input className="inp" placeholder="e.g. 'Toyota Hilux 2016 front brake pads', 'VW Polo 1.2 TSI timing chain kit', 'spark plugs for BMW N20'" value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>e.key==="Enter"&&searchParts()} style={{flex:1}}/>
          <button className="btn btn-lime" onClick={searchParts} disabled={loading} style={{flexShrink:0}}>
            {loading?"Searching...":"Search Parts →"}
          </button>
        </div>
        <div style={{display:"flex",gap:7,marginTop:12,flexWrap:"wrap"}}>
          {["Toyota Hilux brake pads","VW Polo 1.2 TSI timing chain","BMW N20 water pump","Ford Ranger 3.2 timing belt kit","Nissan NP300 head gasket"].map(s=>(
            <button key={s} className="btn btn-ghost" style={{fontSize:11}} onClick={()=>{setQuery(s);}}>{s}</button>
          ))}
        </div>
      </div>

      {/* RESULT */}
      {(loading||aiResult) && (
        <div className="card" style={{padding:20}}>
          {loading
            ? <div style={{display:"flex",gap:12,alignItems:"center",color:T.muted}}><div style={{width:20,height:20,border:`2px solid ${T.lime}`,borderTopColor:"transparent",borderRadius:"50%",animation:"spin 1s linear infinite"}}/><span style={{fontSize:13}}>Finding best parts match...</span><style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style></div>
            : <div style={{fontSize:13,lineHeight:1.8,color:T.muted3,whiteSpace:"pre-wrap"}}>{aiResult}</div>
          }
          {aiResult && (
            <div style={{marginTop:16,paddingTop:16,borderTop:`1px solid ${T.border}`,display:"flex",gap:10,flexWrap:"wrap"}}>
              <button className="btn btn-ghost" style={{fontSize:11}} onClick={()=>{addToCart(query+" (from search)",450);showToast("Added to order cart");}}>+ Add to Order Cart</button>
            </div>
          )}
        </div>
      )}

      {/* CART + ORDERS */}
      {cart.length>0 && (
        <div style={{background:T.limeBg,border:`1px solid ${T.limeBr}`,borderRadius:10,padding:16,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div style={{fontSize:13,fontWeight:700,color:T.lime}}>{cart.length} item{cart.length>1?"s":""} in order cart</div>
          <button className="btn btn-lime" onClick={()=>setShowOrder(true)}>Place Order →</button>
        </div>
      )}

      {/* ACTIVE ORDERS */}
      {activeOrders.length>0 && (
        <div>
          <div style={{fontWeight:800,fontSize:12,letterSpacing:1,color:T.muted,marginBottom:10}}>ACTIVE ORDERS</div>
          <div style={{display:"flex",flexDirection:"column",gap:8}}>
            {activeOrders.map(o=>{
              const stages=["pending","confirmed","en_route","delivered"];
              const cur=stages.indexOf(o.status);
              const stCol={pending:T.amber,confirmed:T.cyan,en_route:T.lime,delivered:T.green}[o.status]||T.muted;
              return(
                <div key={o.id} className="card" style={{padding:18}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:14}}>
                    <div><span className="mono" style={{fontWeight:700,color:T.lime,fontSize:12}}>{o.id}</span><span style={{fontSize:12,color:T.muted,marginLeft:10}}>{o.supplier} · {o.parts.length} items · ETA {fmtDate(o.eta)}</span></div>
                    <span className="tag" style={{background:stCol+"18",color:stCol}}>{o.status.replace("_"," ")}</span>
                  </div>
                  <div style={{display:"flex",alignItems:"center",gap:0,marginBottom:14}}>
                    {stages.map((s,idx)=>(
                      <div key={s} style={{display:"flex",alignItems:"center",flex:idx<stages.length-1?1:0}}>
                        <div style={{display:"flex",flexDirection:"column",alignItems:"center"}}>
                          <div style={{width:24,height:24,borderRadius:"50%",background:idx<=cur?T.lime:T.border2,display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:800,color:idx<=cur?T.bg:T.muted,transition:"all .3s"}}>{idx<cur?"✓":idx+1}</div>
                          <div style={{fontSize:9,color:idx<=cur?T.lime:T.muted,marginTop:4,whiteSpace:"nowrap"}}>{s.replace("_"," ")}</div>
                        </div>
                        {idx<stages.length-1&&<div style={{flex:1,height:2,background:idx<cur?T.lime:T.border2,margin:"0 3px",marginBottom:18,borderRadius:1,transition:"background .3s"}}/>}
                      </div>
                    ))}
                  </div>
                  <div style={{display:"flex",gap:7}}>
                    {o.status==="pending"&&<button className="btn btn-ghost" style={{fontSize:11}} onClick={()=>updateOrderSt(o.id,"confirmed")}>Mark Confirmed</button>}
                    {o.status==="confirmed"&&<button className="btn btn-ghost" style={{fontSize:11}} onClick={()=>updateOrderSt(o.id,"en_route")}>Mark En Route</button>}
                    {o.status==="en_route"&&<button className="btn btn-lime" style={{fontSize:11}} onClick={()=>updateOrderSt(o.id,"delivered")}>✓ Mark Delivered</button>}
                    {!["delivered","cancelled"].includes(o.status)&&<button className="btn btn-red" style={{fontSize:11}} onClick={()=>updateOrderSt(o.id,"cancelled")}>Cancel</button>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {showOrder&&(
        <div className="overlay" onClick={()=>setShowOrder(false)}>
          <div className="card fade" style={{padding:26,width:440}} onClick={e=>e.stopPropagation()}>
            <div style={{fontWeight:800,fontSize:16,marginBottom:16}}>Place Parts Order</div>
            <div style={{background:T.surface,borderRadius:7,padding:12,marginBottom:16}}>
              {cart.map((c,i)=><div key={i} style={{display:"flex",justifyContent:"space-between",fontSize:12,padding:"4px 0"}}><span>{c.name}</span><button onClick={()=>setCart(cart.filter((_,j)=>j!==i))} style={{background:"none",border:"none",color:T.red,cursor:"pointer"}}>×</button></div>)}
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:12}}>
              <div><span className="lbl">Supplier</span><select className="sel" value={oForm.supplier} onChange={e=>setOForm({...oForm,supplier:e.target.value})}>{["AutoZone","Midas","Bearing Man","Tiger Wheel & Tyre","Goldwagen","Custom"].map(s=><option key={s}>{s}</option>)}</select></div>
              <div><span className="lbl">Urgency</span><select className="sel" value={oForm.urgency} onChange={e=>setOForm({...oForm,urgency:e.target.value})}><option value="standard">Standard (4 days)</option><option value="express">Express (2 days)</option><option value="urgent">Urgent (Next day)</option></select></div>
              <div><span className="lbl">Notes</span><textarea className="inp" placeholder="Special instructions..." value={oForm.notes} onChange={e=>setOForm({...oForm,notes:e.target.value})}/></div>
            </div>
            <div style={{display:"flex",gap:10,marginTop:16}}>
              <button className="btn btn-lime" onClick={placeOrder} style={{flex:1}}>Place Order</button>
              <button className="btn btn-ghost" onClick={()=>setShowOrder(false)} style={{flex:1}}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
//  TECH BULLETINS
// ─────────────────────────────────────────────────────────────
function TechBulletins(){
  const[filter,setFilter]=useState("All");
  const tags=["All",...new Set(TECH_BULLETINS.map(t=>t.tag))];
  const list=filter==="All"?TECH_BULLETINS:TECH_BULLETINS.filter(t=>t.tag===filter);
  return(
    <div style={{maxWidth:760}}>
      <div style={{fontWeight:800,fontSize:16,marginBottom:4}}>TECH BULLETINS</div>
      <div style={{fontSize:13,color:T.muted,marginBottom:20}}>Latest technical notices for South African workshops · Sourced from manufacturer bulletins and SA data</div>
      <div style={{display:"flex",gap:7,marginBottom:20,flexWrap:"wrap"}}>
        {tags.map(t=>(
          <button key={t} className="btn" onClick={()=>setFilter(t)} style={{background:filter===t?T.limeBg:"transparent",color:filter===t?T.lime:T.muted,border:`1px solid ${filter===t?T.limeBr:T.border}`,fontSize:12}}>{t}</button>
        ))}
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:12}}>
        {list.map(t=>(
          <div key={t.id} className="card fade" style={{padding:22,borderColor:t.urgent?T.red+"50":T.border}}>
            <div style={{display:"flex",gap:8,alignItems:"center",marginBottom:10}}>
              {t.urgent&&<span className="tag" style={{background:T.redBg,color:T.red}}>⚠ URGENT</span>}
              <span className="tag" style={{background:T.limeBg,color:T.lime,border:`1px solid ${T.limeBr}`}}>{t.tag}</span>
              <span style={{fontSize:11,color:T.muted,fontFamily:"'DM Mono',monospace"}}>{t.date}</span>
            </div>
            <div style={{fontWeight:800,fontSize:15,marginBottom:10}}>{t.title}</div>
            <div style={{fontSize:13,color:T.muted3,lineHeight:1.75}}>{t.body}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
//  MODAL ROUTER
// ─────────────────────────────────────────────────────────────
function ModalRouter({modal,close,ctx}){
  if(!modal)return null;
  return(
    <div className="overlay fade" onClick={close}>
      <div className="card" style={{padding:28,maxWidth:500,width:"90%"}} onClick={e=>e.stopPropagation()}>
        <div style={{fontWeight:800,fontSize:16,marginBottom:16}}>{modal.title||"Details"}</div>
        <div style={{fontSize:13,color:T.muted3,lineHeight:1.7}}>{modal.body||""}</div>
        <button className="btn btn-ghost" onClick={close} style={{marginTop:18,width:"100%"}}>Close</button>
      </div>
    </div>
  );
}

// Reference for MAKES used in WorkshopOS
const MAKES = {
  Toyota:["Hilux","Corolla","Fortuner","Land Cruiser","Avanza","HiAce","Quantum","Prado","Rush"],
  Volkswagen:["Polo","Golf","Tiguan","Amarok","Caddy","Transporter","Passat"],
  Ford:["Ranger","Everest","EcoSport","Fiesta","Focus"],
  Hyundai:["Tucson","Creta","i20","i30","H100","Santa Fe"],
  Kia:["Sportage","Picanto","Rio","Sorento","Seltos"],
  BMW:["3 Series","5 Series","X3","X5","1 Series","M3"],
  Mercedes:["C-Class","E-Class","GLC","Sprinter","Vito"],
  Nissan:["NP200","NP300","X-Trail","Navara","Patrol"],
  Isuzu:["D-Max","MU-X","KB 300"],
  Mazda:["CX-5","Mazda3","BT-50"],
  Renault:["Kwid","Duster","Clio","Sandero"],
  Chevrolet:["Spark","Sonic","Trailblazer"],
};
