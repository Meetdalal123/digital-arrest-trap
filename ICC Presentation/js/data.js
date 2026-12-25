/**
 * Game content: 7 Escalation Rounds for
 * "48 Hours: The Digital Arrest Trap"
 *
 * All options are written to be balanced in length, tone, and clarity
 * so players get zero visual or stylistic spoilers before clicking.
 */
window.GAME_ROUNDS = [
  {
    id: 1,
    shortTitle: "The SMS Bait",
    tag: "Round 1 · The SMS Bait",
    duration: 60,
    composureLoss: 15,
    artifactType: "sms",
    artifact: {
      sender: "VK-TRAIIN",
      time: "10:14 AM",
      body:
        "URGENT: Parcel seized by Customs with illegal items linked to your Aadhaar & mobile. Your SIM will be disconnected in 2 hrs. Press 1 or call +91 98XXX-41209 immediately to avoid legal action."
    },
    prompt: "You receive this SMS during class. What should you do?",
    options: [
      {
        id: "verify_official",
        text: "Ignore the number in the SMS and check directly on the official courier app or TRAI portal.",
        correct: true
      },
      {
        id: "call_number",
        text: "Call the listed helpline right away to clarify your Aadhaar details before the SIM is cut.",
        correct: false
      },
      {
        id: "share_aadhaar",
        text: "Reply with the last four digits of your Aadhaar so they can verify you are not involved.",
        correct: false
      },
      {
        id: "press_one",
        text: "Forward the SMS to your bank branch and dial the sender back to request a case receipt.",
        correct: false
      }
    ],
    correctConfirm: "Urgency SMS links are spoofed bait—always verify directly on official apps or portals.",
    debrief: {
      trick: "Panic and urgency bait using SMS header spoofing to rush you off official channels.",
      legal: "Neither TRAI nor Customs disconnects SIMs or clears seized parcels through random mobile numbers.",
      action: "Disconnect from the message and verify directly on official apps, portals, or Sanchar Saathi."
    },
    talkingPoint:
      "Fake courier/TRAI urgency is the entry funnel. Panic overrides rational verification before any legal claim is even tested."
  },
  {
    id: 2,
    shortTitle: "Caller-ID Spoofing",
    tag: "Round 2 · Caller-ID Spoofing",
    duration: 60,
    composureLoss: 15,
    artifactType: "call",
    artifact: {
      caller: "Mumbai Cyber Crime",
      number: "+91 22-4091-XXXX · VoIP",
      badge: "Incoming"
    },
    prompt: "The caller claims an FIR is open and starts questioning you by phone. What applies here?",
    options: [
      {
        id: "hang_up",
        text: "Hang up immediately, because Indian police do not conduct interrogations over spoofed or VoIP calls.",
        correct: true
      },
      {
        id: "stay_polite",
        text: "Stay on the call and answer basic questions so the caller records you as cooperative.",
        correct: false
      },
      {
        id: "verify_badge",
        text: "Ask the caller to read out a badge number over the phone and proceed if it sounds formal.",
        correct: false
      },
      {
        id: "confirm_address",
        text: "Confirm your hostel address so they can send a patrol officer to collect your phone.",
        correct: false
      }
    ],
    correctConfirm: "Police never run preliminary interrogations over spoofed Caller-ID or VoIP calls.",
    debrief: {
      trick: "Caller-ID spoofing mimics an official police landline to borrow instant state authority.",
      legal: "Law enforcement does not conduct preliminary interrogations over spoofed calls or VoIP.",
      action: "Cut the call, note the number, and verify any real FIR at a local police station or official portal."
    },
    talkingPoint:
      "Caller-ID spoofing exploits trust in State authority—a core reason regulatory and telecom duties matter under Article 21."
  },
  {
    id: 3,
    shortTitle: "Video Call Interrogation",
    tag: "Round 3 · The Video Call Interrogation",
    duration: 60,
    composureLoss: 20,
    artifactType: "video",
    artifact: {
      speaker: "INSPECTOR R. VERMA · CYBER CELL",
      platform: "Encrypted Video Call · 04:12",
      quote:
        "Lock your door right now. Stay on camera until clearance. Do not inform your family or a lawyer—you are under digital arrest."
    },
    prompt: "Can Indian law enforcement keep you under \"digital arrest\" on a video call?",
    options: [
      {
        id: "no_virtual_arrest",
        text: "No. End the call and alert family or a lawyer, since arrest requires physical procedure and safeguards.",
        correct: true
      },
      {
        id: "yes_high_value",
        text: "Yes—cyber cells may restrict your movement online in urgent money-laundering probes.",
        correct: false
      },
      {
        id: "only_with_consent",
        text: "Only if the officer agrees to keep the session recorded until a magistrate logs in.",
        correct: false
      },
      {
        id: "wait_two_hours",
        text: "Stay isolated on camera for up to two hours before asking permission to call a parent.",
        correct: false
      }
    ],
    correctConfirm: "No virtual arrest exists in India—D.K. Basu & BNSS Sec. 35–38 mandate physical safeguards.",
    debrief: {
      trick: "Forced isolation cuts you off from family and legal counsel while keeping you compliant on camera.",
      legal: "No \"virtual arrest\" exists. D.K. Basu guidelines and BNSS Sec. 35–38 mandate arrest memos, family notice, and a lawyer.",
      action: "End the video call immediately and tell a trusted person or lawyer before taking any step."
    },
    talkingPoint:
      "This is the exact moment Article 21 personal liberty and D.K. Basu / BNSS Sec. 35–38 safeguards are turned upside down."
  },
  {
    id: 4,
    shortTitle: "Spot the Forgery",
    tag: "Round 4 · Spot the Forgery",
    duration: 60,
    composureLoss: 15,
    artifactType: "warrant",
    artifact: {
      source: "Forwarded via WhatsApp · 14:22",
      court: "Supreme Court / Central Bureau of Investigation",
      title: "NON-BAILABLE DIGITAL ARREST WARRANT",
      ref: "Case No. SC/CBI/9084/2026",
      date: "Issued: Today",
      body:
        "The accused is hereby directed to maintain strict secrecy, refrain from contacting any counsel, and deposit a refundable verification bond via UPI within 45 minutes.",
      sealText: "GOVT OF INDIA · CYBER SEAL"
    },
    prompt: "You receive this document on WhatsApp. Which assessment is legally sound?",
    options: [
      {
        id: "forged_red_flags",
        text: "WhatsApp delivery, the mismatched Supreme Court/CBI seal, and the secrecy/UPI demand prove it is forged.",
        correct: true
      },
      {
        id: "check_after_bond",
        text: "Pay the refundable bond first to stop the warrant, then verify the case number at court.",
        correct: false
      },
      {
        id: "seal_looks_official",
        text: "Because the seal carries a government header and case number, treat the secrecy clause as binding.",
        correct: false
      },
      {
        id: "reply_whatsapp",
        text: "Reply on WhatsApp with your PAN and address so the clerk can reissue a signed paper copy.",
        correct: false
      }
    ],
    correctConfirm: "Courts and police never send live arrest warrants on WhatsApp to coerce payment or secrecy.",
    debrief: {
      trick: "Fake judicial formatting and merged seals mimic official court orders to silence skepticism.",
      legal: "Courts and police never send live arrest warrants on WhatsApp to coerce secrecy or compliance.",
      action: "Save a screenshot for evidence, refuse payment, and verify real case records only via e-Courts or counsel."
    },
    talkingPoint:
      "Forged warrants exploit legal illiteracy—students who missed Round 4 show how visual authority overrides procedural checks."
  },
  {
    id: 5,
    shortTitle: "The Mule Account Trap",
    tag: "Round 5 · The Mule Account Trap",
    duration: 60,
    composureLoss: 25,
    artifactType: "transfer",
    artifact: {
      amount: "₹50,000",
      account: "RBI_VERIFICATION_ESCROW · IMPS / UPI",
      window: "Clearance window: 15 min",
      note:
        "\"Transfer your balance to the RBI Verification Account to prove these funds are clean. The full amount will be refunded in 30 minutes.\""
    },
    prompt: "The caller pressures you to transfer ₹50,000 to prove your innocence. What do you do?",
    options: [
      {
        id: "refuse_transfer",
        text: "Refuse and disconnect, as there is no \"RBI Verification Account\" and money routes to mule accounts.",
        correct: true
      },
      {
        id: "send_small_test",
        text: "Transfer half first as a good-faith check and keep the UPI screenshot as refund proof.",
        correct: false
      },
      {
        id: "send_full_refundable",
        text: "Complete the ₹50,000 transfer immediately so the refund clears within 30 minutes.",
        correct: false
      },
      {
        id: "ask_upi_name",
        text: "Pay only after the caller reads out a different personal UPI ID ending in \"@okaxis\".",
        correct: false
      }
    ],
    correctConfirm: "There is no RBI Verification Account—transfers disappear immediately into mule accounts.",
    debrief: {
      trick: "Disguising theft as a temporary, refundable \"RBI clearance\" transfer lowers resistance.",
      legal: "No RBI Verification Account exists. Funds route through mule accounts tied to KYC lapses and bank liability.",
      action: "Never transfer money to prove innocence; hang up and report the account details immediately."
    },
    talkingPoint:
      "Every ₹50,000 loss triggers the core legal question of our presentation: KYC lapses, mule accounts, and bank liability."
  },
  {
    id: 6,
    shortTitle: "Constitutional Check",
    tag: "Round 6 · Constitutional Check (Lightning)",
    duration: 60,
    composureLoss: 10,
    artifactType: "brief",
    artifact: {
      label: "Lightning Round · Syllabus Tie-In",
      text:
        "When organised cyber syndicates detain citizens psychologically, drain savings, and violate privacy, which constitutional Article anchors the State's affirmative duty to protect victims?"
    },
    prompt: "Which Article protects life, personal liberty, and privacy?",
    options: [
      { id: "art_14", text: "Article 14", correct: false },
      { id: "art_19", text: "Article 19", correct: false },
      { id: "art_21", text: "Article 21", correct: true },
      { id: "art_32", text: "Article 32", correct: false }
    ],
    correctConfirm: "Article 21 protects life, liberty, and privacy—including State duty against non-State syndicates.",
    debrief: {
      trick: "Mixing up equality (14), freedoms (19), and remedies (32) with the core liberty guarantee.",
      legal: "Article 21 protects life, liberty, and privacy, requiring affirmative State protection even against non-State syndicates.",
      action: "Remember Article 21 anchors constitutional claims for systemic failure and victim compensation."
    },
    talkingPoint:
      "Direct bridge to your slides: Article 21 grounds both State affirmative duty and public-law compensation."
  },
  {
    id: 7,
    shortTitle: "The Golden Hour Escape",
    tag: "Round 7 · The Golden Hour Escape",
    duration: 60,
    composureLoss: 10,
    artifactType: "brief",
    artifact: {
      label: "Final Scenario · Golden Hour",
      text:
        "Someone in your family realised money was sent to a scammer minutes ago. Rapid action before funds are layered out is critical to freeze the mule accounts."
    },
    prompt: "Which is the single fastest emergency helpline to dial immediately after losing money?",
    options: [
      { id: "100", text: "100", correct: false },
      { id: "112", text: "112", correct: false },
      { id: "1930", text: "1930", correct: true },
      { id: "181", text: "181", correct: false }
    ],
    correctConfirm: "Call 1930 (CFCFRMS) or file on cybercrime.gov.in immediately to freeze mule accounts.",
    debrief: {
      trick: "General emergency numbers add forwarding delays when mule accounts empty out in minutes.",
      legal: "1930 (CFCFRMS) triggers rapid lien holds across banks to pursue restitution under BNSS Sec. 497/503.",
      action: "Dial 1930 right away and submit transaction details on cybercrime.gov.in within the golden hour."
    },
    talkingPoint:
      "1930 is the practical restitution hook—connecting CFCFRMS rapid freezes with BNSS Sec. 497/503 recovery."
  }
];
