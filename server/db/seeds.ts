import { Lesson, EmergencyContact, IncidentReport, NewsAlert, FeedbackItem } from "../../src/types";

export const seedLessons: Lesson[] = [
  {
    id: "upi-scam",
    title: "Understanding UPI & Mobile Wallet Scams",
    category: "UPI & Payments",
    difficulty: "Beginner",
    summary: "Learn how scammers use QR codes, fake payment screenshots, and 'money request' features to steal from your mobile wallet.",
    videoUrl: "dQw4w9WgXcQ", // Standard YouTube link placeholder (or any educational video code)
    content: `
# UPI Payment Scams: How They Work

Unified Payments Interface (UPI) has made money transfers instant and easy. Unfortunately, this speed is also what fraudsters exploit. The most important rule of UPI is: **You never need to enter your UPI PIN to RECEIVE money.** Scams usually involve getting you to enter your PIN under false pretenses.

### Common UPI Scam Types:
1. **The "Send Money to Receive Money" Trick**: Scammers pretend to buy an item you listed online. They send a "Request Money" link or QR code, claiming it's to pay you. Once you scan/click and enter your UPI PIN, money is *debited* from your account instead of credited.
2. **Fake Payment Screenshots**: Fraudsters show you a fabricated receipt screen that looks exactly like Google Pay, PhonePe, or Paytm, claiming they have sent you the money, and urging you to hand over goods.
3. **Collect Request Abuse**: You receive an unexpected notification on your UPI app asking you to approve a transaction, disguised as a refund or cashback.
    `,
    preventionTactics: [
      "Never enter your UPI PIN when receiving money.",
      "Check your actual bank balance, do not trust screenshot receipts.",
      "Decline any unexpected 'Collect Requests' in your payment apps.",
      "Always verify the beneficiary name shown on the UPI screen before confirming."
    ],
    xpReward: 50,
    quiz: [
      {
        id: "upi-q1",
        question: "A buyer online claims they want to pay you Rs 5,000 for your old phone. They send you a UPI QR code and say 'Scan this code and enter your PIN to receive the cash.' What should you do?",
        options: [
          "Scan the code and enter your PIN quickly before they cancel.",
          "Refuse immediately. You never need to enter a PIN or scan a code to receive money.",
          "Check if your UPI app is updated first, then scan it.",
          "Ask them to send a screenshot of the QR code to verify it."
        ],
        correctAnswerIndex: 1,
        explanation: "Entering your UPI PIN always authorizes money to leave your account. To receive money, you only need to share your phone number or UPI ID—never enter your PIN."
      }
    ]
  },
  {
    id: "phishing-basics",
    title: "Identifying Phishing Emails and SMS",
    category: "Phishing & Links",
    difficulty: "Beginner",
    summary: "Discover how to spot deceptive emails, fake bank notices, and suspicious text messages before clicking dangerous links.",
    videoUrl: "6K8_y-Z7a_M",
    content: `
# Phishing: The Art of Digital Deception

Phishing is when criminals send fake messages designed to trick you into giving away sensitive information like passwords, bank details, or social security numbers. They often impersonate trusted institutions: banks, delivery companies, government agencies, or even your workplace.

### Red Flags of Phishing:
- **High Urgency**: 'Your account will be blocked in 24 hours!' Scammers don't want you to think.
- **Generic Greetings**: 'Dear Customer' instead of your actual name.
- **Suspicious Sender Domain**: The email address looks slightly off (e.g., \`support@paypa1-security.com\` instead of \`paypal.com\`).
- **Mismatched Links**: The text says \`icicibank.com\` but hovering reveals it points to a strange third-party URL.
    `,
    preventionTactics: [
      "Look closely at the sender's full email address, not just the display name.",
      "Do not click links in SMS claiming your bank account, electricity connection, or SIM card is blocked.",
      "Bookmark official banking websites and only access them through bookmarks."
    ],
    xpReward: 50,
    quiz: [
      {
        id: "phish-q1",
        question: "You receive an SMS: 'Your Netflix account is suspended. Update your card immediately at: http://netflix-renew-billing.net/login.' How do you verify this?",
        options: [
          "Click the link and log in to see if it works.",
          "Call the phone number that sent the SMS to argue.",
          "Close the SMS, open your Netflix app or go to netflix.com directly in your browser, and check your billing status there.",
          "Forward the message to your friends to see if they got it too."
        ],
        correctAnswerIndex: 2,
        explanation: "Always log in through the official app or direct website bookmark. Scammers create highly accurate copies of login pages on domains like netflix-renew-billing.net to steal credentials."
      }
    ]
  },
  {
    id: "qr-code-scams",
    title: "QR Code Fraud & Digital Spoofing",
    category: "Phishing & Links",
    difficulty: "Beginner",
    summary: "How QR codes can mask malicious links, download malware onto your device, or trigger unauthorized transactions.",
    videoUrl: "9H_A1_7M1vU",
    content: `
# QR Code Fraud: Hidden Danger Behind the Squares

Quick Response (QR) codes are extremely convenient, but they are visually unreadable by humans. A QR code is simply a link in a visual format. Scammers exploit this to hide malicious destinations.

### Common QR Frauds:
- **Sticker Overlay**: Fraudsters paste their own fake QR code stickers over the legitimate merchant QR codes at shops or parking meters, redirecting payments to themselves.
- **Malicious Downloads**: QR codes in flyers or emails that, when scanned, automatically trigger silent file downloads containing trojans or spyware.
- **Consent Hijacking**: QR codes that claim to log you into a service but actually authorize the scammer's device to access your account (common on WhatsApp Web or Discord).
    `,
    preventionTactics: [
      "Inspect physical QR stickers to ensure they haven't been pasted over other codes.",
      "Always check the preview URL on your phone's camera screen before tapping it.",
      "Never scan QR codes sent by strangers via chats or social media."
    ],
    xpReward: 40,
    quiz: [
      {
        id: "qr-q1",
        question: "At a local vegetable vendor, you notice a QR code poster that looks slightly bumpy, with a new sticker pasted over the original printed code. What should you do?",
        options: [
          "Scan it anyway; it's probably just a shop update.",
          "Alert the merchant that their QR code might have been tampered with, and pay via cash or manual ID entry.",
          "Take a photo of it and try to decode it on your PC.",
          "Tear off the sticker yourself."
        ],
        correctAnswerIndex: 1,
        explanation: "Fraudsters overlay stickers on retail QR codes to divert payments. Pointing it out to the merchant prevents other customers from losing money."
      }
    ]
  },
  {
    id: "fake-delivery-sms",
    title: "Fake Parcel & Delivery Notifications",
    category: "Phishing & Links",
    difficulty: "Intermediate",
    summary: "Learn to recognize SMS alerts about 'unclaimed parcels', 'incorrect delivery addresses', or fake custom charges.",
    videoUrl: "u8MJuXk7Wos",
    content: `
# The Fake Parcel Delivery Trap (Smishing)

As online shopping increases, delivery-themed scams have exploded. Scammers send text messages pretending to be FedEx, DHL, USPS, or India Post, claiming your package is held up.

### How the Scam Plays Out:
1. You receive an SMS: *"Your package has a wrong address. Please pay a Rs. 25 re-delivery fee and correct it at: [link]"*
2. You click the link, showing a professional-looking tracking dashboard.
3. You enter your home address, card details, and eventually authorize an OTP.
4. Instead of charging a small fee, the scammers steal your credit card details or initiate a massive bank debit.
    `,
    preventionTactics: [
      "Never trust unexpected tracking texts if you haven't ordered anything.",
      "Check tracking status only by logging directly into the retail site where you ordered.",
      "Do not trust SMS links that demand payments for address corrections."
    ],
    xpReward: 50,
    quiz: [
      {
        id: "delivery-q1",
        question: "You receive an SMS about a FedEx shipment being held for address confirmation. You did order something online recently. What is your safest next step?",
        options: [
          "Click the link to check; since you ordered a parcel, it must be real.",
          "Open your web browser, navigate to the official FedEx website, and paste your tracking number there.",
          "Reply to the SMS with your correct address details.",
          "Ignore it completely, even if your parcel is late."
        ],
        correctAnswerIndex: 1,
        explanation: "Entering tracking numbers directly on official websites is the only safe way to confirm delivery status, avoiding fake Smishing links."
      }
    ]
  },
  {
    id: "tech-support-scam",
    title: "Tech Support & Pop-up Scams",
    category: "Social Engineering",
    difficulty: "Beginner",
    summary: "Protect your elders from scary computer screen pop-ups claiming viruses exist and demanding urgent phone support payments.",
    videoUrl: "8kZlreU1Xp4",
    content: `
# Tech Support Frauds: Weaponizing Fear

Tech support scams prey primarily on senior citizens and non-technical users. They rely on high-volume fear and confusion.

### Typical Attack Cycle:
1. **The Pop-Up**: While browsing, a flashing red warning fills the computer screen with siren sounds: *"ALERT! System Infected! Call Microsoft Security at +1-800-XXX-XXXX immediately!"*
2. **The Call**: Out of panic, the victim calls. A polite 'engineer' asks to install remote access software (like AnyDesk, TeamViewer, or UltraViewer) to 'fix' it.
3. **The Payload**: The scammer locks the screen, shows fake terminal outputs, steals banking credentials, and demands $500 in gift cards or bank transfers for the fix.
    `,
    preventionTactics: [
      "Know that legitimate security warnings from Microsoft or Apple will never list phone numbers.",
      "Never install AnyDesk or TeamViewer on your computer at the request of an incoming caller.",
      "If a webpage freezes your browser, simply restart your computer or force-close the web browser."
    ],
    xpReward: 50,
    quiz: [
      {
        id: "tech-q1",
        question: "Your grandfather is panicked. His computer screen is blue and says 'WINDOWS CRITICAL VIRUS. Call 1800-555-HELP now.' What should you tell him?",
        options: [
          "Call the number quickly to protect his bank data.",
          "It's a fake webpage trying to scare him. Force-close the browser or restart the computer; his files are perfectly safe.",
          "Install AnyDesk immediately and let Microsoft fix it.",
          "Unplug the computer and throw it away as it is infected with a physical virus."
        ],
        correctAnswerIndex: 1,
        explanation: "Real operating systems never ask you to call phone numbers. These are malicious websites running in full-screen mode to lock the browser and trigger panic."
      }
    ]
  },
  {
    id: "identity-theft-basics",
    title: "SIM Swapping and Identity Theft",
    category: "Device & Password Security",
    difficulty: "Advanced",
    summary: "Understand the sophisticated methods scammers use to hijack your phone number, bypass 2FA, and access banking portals.",
    videoUrl: "T8rZscG5B-8",
    content: `
# SIM Swapping: The Ultimate Account Takeover

Many services send login verification OTPs to your mobile number. If a scammer can steal your mobile number, they can bypass multi-factor authentication (2FA) and empty your accounts.

### How SIM Swapping Occurs:
1. **Phishing**: Scammers gather your birth date, identity documents, and mother's maiden name.
2. **Impersonation**: They contact your mobile carrier, claiming they 'lost' their SIM card and need to activate a new one.
3. **Deactivation**: Your phone suddenly loses all signal ('No Service').
4. **Takeover**: All your OTPs and messages now route to the scammer's physical handset.
    `,
    preventionTactics: [
      "Contact your mobile provider and add an account-level PIN or security question for any SIM re-issuance.",
      "If your phone suddenly shows 'No Service' or 'SIM Not Provisioned' at home, report it to your carrier immediately.",
      "Use Authenticator Apps (Google Authenticator, Duo) rather than SMS for high-value account 2FA."
    ],
    xpReward: 60,
    quiz: [
      {
        id: "sim-q1",
        question: "Your phone suddenly loses signal completely and displays 'SIM Not Provisioned' in the middle of the day. You check other phones in your house, and they have perfect network. What should you do?",
        options: [
          "Wait 24 hours to see if network restores automatically.",
          "Immediately contact your mobile operator and check if a replacement SIM card was requested. Monitor your bank accounts.",
          "Clean your physical SIM card tray with water.",
          "Turn on Airplane Mode and go to sleep."
        ],
        correctAnswerIndex: 1,
        explanation: "Sudden cell service loss while others have network is a critical indicator of a SIM Swap attack. Immediate carrier notification freezes further scam actions."
      }
    ]
  }
];

export const seedContacts: EmergencyContact[] = [
  {
    id: "nat-1930",
    name: "National Cyber Crime Helpline (India)",
    category: "Government Hotline",
    number: "1930",
    description: "The primary Indian federal hotline to report cyber financial frauds immediately. Crucial to call within the golden hour (first 2 hours of transaction) to freeze stolen funds.",
    location: "National",
    hours: "24/7"
  },
  {
    id: "nat-us-ic3",
    name: "FBI Internet Crime Complaint Center (US IC3)",
    category: "Government Hotline",
    number: "ic3.gov",
    description: "The official United States government portal for filing complaints about cybercrimes, ransomware, business email compromises, and online scams.",
    location: "United States",
    hours: "Online Portal"
  },
  {
    id: "delhi-cyber",
    name: "Delhi Cyber Crime Police Cell HQ",
    category: "Cyber Cell",
    number: "011-20892633",
    description: "Cybercrime cell head office in Dwarka, specialized in resolving financial scams, cyberbullying, and system hacks in the national capital region.",
    location: "Delhi",
    hours: "9:30 AM - 6:00 PM"
  },
  {
    id: "mumbai-cyber",
    name: "Mumbai Bandra-Kurla Cyber Police Cell",
    category: "Cyber Cell",
    number: "022-26504000",
    description: "Specialized metropolitan department handles localized online bank frauds, identity theft complaints, and social media abuse.",
    location: "Maharashtra",
    hours: "24/7 Support"
  },
  {
    id: "senior-helpline",
    name: "ElderLine (Senior Citizen Helpline)",
    category: "Institutional helpline",
    number: "14567",
    description: "National support line assisting senior citizens with security guidance, pension scam resolutions, legal issues, and physical assistance.",
    location: "National",
    hours: "8:00 AM - 8:00 PM"
  }
];

export const seedIncidents: IncidentReport[] = [
  {
    id: "inc-001",
    title: "Fake Electricity Bill SMS Scams",
    description: "Multiple senior citizens in Dwarka Sector 12 received SMS alerts claiming 'Electricity will be disconnected by 10 PM tonight due to unpaid dues. Call 8230-XXXXXX.' Victims who called were urged to download AnyDesk and lost Rs. 40,000.",
    type: "Financial Fraud",
    location: "Delhi",
    lat: 28.5921,
    lng: 77.0460,
    date: "2026-07-10",
    status: "FORWARDED",
    governmentRefId: "NCRB-2026-89412",
    severity: "High"
  },
  {
    id: "inc-002",
    title: "UPI QR Overlay in Local Grocery Stores",
    description: "Fraudulent Google Pay QR code stickers were pasted over authentic merchant QR stands at the central university market. Payments were redirected to a private wallet before being flagged by students.",
    type: "Financial Fraud",
    location: "Uttar Pradesh",
    lat: 26.8467,
    lng: 80.9462,
    date: "2026-07-09",
    status: "RESOLVED",
    governmentRefId: "NCRB-2026-77310",
    severity: "Medium"
  },
  {
    id: "inc-003",
    title: "SIM Swapping / WhatsApp Account Takeover",
    description: "A retired teacher's SIM suddenly lost signal. Fraudsters registered his WhatsApp on another device using an intercepted activation code, then sent urgent messages to all his contacts asking for loans due to a 'medical emergency'.",
    type: "Phishing & Identity",
    location: "Maharashtra",
    lat: 19.0760,
    lng: 72.8777,
    date: "2026-07-08",
    status: "UNDER_REVIEW",
    governmentRefId: "NCRB-2026-44109",
    severity: "High"
  }
];

export const seedNews: NewsAlert[] = [
  {
    id: "news-1",
    title: "URGENT ADVISORY: Fake APK Files Disguised as 'Government Subsidy Planners'",
    content: "The Ministry of Electronics and IT (MeitY) has issued a critical warning regarding malicious WhatsApp messages containing downloadable Android .APK files. These apps mimic state-sponsored subsidy planners, but once installed, they silently record your SMS logs, capture banking OTPs, and forward them to offshore servers.",
    type: "Urgent Threat",
    date: "2026-07-11",
    source: "CERT-In (Indian Computer Emergency Response Team)",
    severity: "critical"
  },
  {
    id: "news-2",
    title: "Rising Fraud in International Parcel Custom Clearances",
    content: "An exponential rise in custom-clearance frauds has been reported. Scammers call victims claiming their parcel has been seized containing illegal substances. They demand massive 'legal release' fees via bank transfers. Government customs departments never settle penalties over WhatsApp or phone calls.",
    type: "Advisory",
    date: "2026-07-05",
    source: "Cyber Crime Coordination Centre (I4C)",
    severity: "warning"
  },
  {
    id: "news-3",
    title: "Introduction of Safety Filters by Major Telecom Providers",
    content: "Leading network providers are rolling out server-level spam message filtering to curb smishing. SMS containing fraudulent link architectures (IP addresses in place of secure domains) will be auto-blocked before delivery to end users.",
    type: "General Awareness",
    date: "2026-06-28",
    source: "Telecom Regulatory Authority",
    severity: "info"
  }
];

export const seedFeedback: FeedbackItem[] = [
  {
    id: "feed-1",
    name: "Suresh Chandra",
    role: "Senior Citizen",
    rating: 5,
    comment: "This app is a blessing. The UPI Scam lesson saved me yesterday from a buyer who sent a code to receive money. I knew exactly what to do!",
    date: "2026-07-09"
  },
  {
    id: "feed-2",
    name: "Ananya Roy",
    role: "College Student",
    rating: 5,
    comment: "The AI Scanner analyzed a WhatsApp forward message about work-from-home jobs. It instantly flagged the risks and tactics used. Fantastic tool!",
    date: "2026-07-10"
  },
  {
    id: "feed-3",
    name: "Rajesh K.",
    role: "Parent",
    rating: 4,
    comment: "The structured lessons are easy to digest even for someone non-technical. Highly recommend going through the Phishing basic course.",
    date: "2026-07-11"
  }
];
