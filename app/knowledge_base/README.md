
Cyber Awareness Chatbot Knowledge Base (UK Edition)
Version: 1.0
Date: 6 November 2025
Format: .txt (CRLF), UTF-8

Purpose
-------
This pack provides an academically referenced, UK-centric knowledge base for a cybersecurity awareness chatbot. 
Each entry is paraphrased from authoritative sources and includes tags, audience, and reflective prompts for interactivity.

How to Use
----------
- Index all .txt files in your retriever (each file can be chunked by sections).
- Attach metadata from kb_references_catalogue.csv to improve ranking and citation rendering.
- Always display a brief disclaimer in chatbot responses.

RAG Workflow (Architecture)
---------------------------
    ┌──────────────────────────────────────────┐
    │ USER QUERY (e.g., "What is ransomware?")│
    └──────────────────────────────────────────┘
                      │
                      ▼
    ┌──────────────────────────────────────────┐
    │ 1) Intent Detection / Classification     │
    │    (e.g., phishing, privacy, cloud)      │
    └──────────────────────────────────────────┘
                      │
                      ▼
    ┌──────────────────────────────────────────┐
    │ 2) Retriever                             │
    │    - Embed query + KB chunks             │
    │    - Rank top-k relevant snippets        │
    └──────────────────────────────────────────┘
                      │
                      ▼
    ┌──────────────────────────────────────────┐
    │ 3) Context Builder / Augmenter           │
    │    - Merge snippets + metadata (tags,    │
    │      audience, source refs)              │
    │    - Add safety + scope disclaimers      │
    └──────────────────────────────────────────┘
                      │
                      ▼
    ┌──────────────────────────────────────────┐
    │ 4) Generator / Summariser                │
    │    - Compose clear answer                │
    │    - Insert short in-text citation(s)    │
    │    - Add 1–2 reflective prompts          │
    └──────────────────────────────────────────┘
                      │
                      ▼
    ┌──────────────────────────────────────────┐
    │ 5) Chatbot Output                        │
    │    - Actionable steps                    │
    │    - Reference summary (Harvard in UI)   │
    └──────────────────────────────────────────┘

Retrieval Priority
------------------
1) Local organisational policies (if present)
2) NCSC / ICO guidance (UK)
3) ENISA (EU) good practices
4) NIST/CISA for architectural/technical depth

Ethical & Academic Notes
------------------------
- Content is paraphrased for educational use; do not paste licensed standards verbatim.
- Cite sources in your UI using the catalogue (Harvard style provided).
- Do not enter personal or special-category data into the chatbot.

File List
---------
- 01_phishing_guidance_ncsc.txt — Phishing – Defending Your Organisation
- 02_smishing_and_vishing_ncsc.txt — Smishing and Vishing – Spot and Report
- 03_ransomware_guidance_ncsc.txt — Ransomware – Prepare, Prevent, Respond
- 04_password_best_practice_ncsc.txt — Password and Passphrase Best Practice
- 05_mfa_best_practice_cisa.txt — Multi‑Factor Authentication – Why and How
- 06_data_breach_reporting_ico.txt — Personal Data Breaches – Reporting and Timing
- 07_gdpr_security_outcomes_ncsc.txt — GDPR Security Outcomes (NCSC + ICO)
- 08_data_minimisation_and_accountability_ico.txt — Data Minimisation and Accountability
- 09_shadow_it_risks_enisa.txt — Shadow IT – Risks and Controls
- 10_zero_trust_architecture_nist.txt — Zero Trust Architecture – Principles
- 11_incident_response_nist_sp80061.txt — Computer Security Incident Handling
- 12_cloud_security_basics_ncsc.txt — Cloud Security – Basics and Shared Responsibility
- 13_social_engineering_awareness_ncsc.txt — Social Engineering – Recognise and Resist
- 14_supply_chain_risk_enisa.txt — Supply‑Chain Cybersecurity
- 15_byod_policy_ncsc.txt — BYOD – Secure Personal Devices at Work
- 16_secure_disposal_and_retention_ico.txt — Secure Disposal and Retention
- 17_cyber_awareness_for_employees_ncsc_enisa.txt — Cyber Awareness for Employees
