# Demo video script (60–90 seconds): booking with no internet

Language: Iraqi Arabic voice, English subtitles. Recorded on a laptop in Chrome, with the live prototype (`main` branch).

**Before recording**
- Use a made-up name and number only (for example «مراجع تجريبي», 07700000000). The live prototype's booking list can be read by anyone (see README → Privacy), so never type a real person's details.
- Open the app once while online so it is cached. Close other tabs and notifications.
- Screen recording on Windows: Win+Alt+R (Xbox Game Bar), or film the screen with a phone on a stand.

| # | Time | On screen | Ali says (Iraqi) | English subtitle |
|---|---|---|---|---|
| 1 | 0–8 s | Ali's face, then the app's home screen with the green **Online** pill | «هذا نبض، استقبال ذكي للعيادات الصغيرة. خلي أورّيكم شيصير لما النت ينكطع.» | "This is Nabd, a smart reception desk for small clinics. Let me show you what happens when the internet cuts out." |
| 2 | 8–18 s | Turn on **airplane mode** (Windows quick settings). If the page does not notice right away, wait a few seconds. The pill changes to **Offline Mode** and the offline banner appears | «هسه شغلت وضع الطيران. ماكو نت نهائياً، مثل عيادة بمنطقة النت بيها ضعيف.» | "I've turned on airplane mode. No internet at all, like a clinic in a weak-signal area." |
| 3 | 18–35 s | Fill the booking form: fake name, fake phone, "Monday 9 AM", "child vaccination". Press **Save Appointment Request** | «مراجع يريد يحجز موعد لقاح لابنه يوم الإثنين. أكتب الطلب وأدوس حجز.» | "A patient wants a vaccination appointment for their child on Monday. I fill in the request and press book." |
| 4 | 35–45 s | The message "Saved safely on this device" and the queue item with the **Saved Offline (IndexedDB)** badge (zoom in) | «شوفوا: الطلب ما ضاع. انحفظ على نفس الجهاز، ومكتوب عليه محفوظ بالجهاز.» | "Look: the request isn't lost. It's saved on this same device, marked as saved offline." |
| 5 | 45–55 s | Turn airplane mode **off**. The pill goes back to **Online** | «هسه رجعت النت.» | "Now the internet is back." |
| 6 | 55–68 s | The queue item changes to the **Synced to Firestore** badge on its own (zoom in on the badge). If it does not change within a few seconds, press **Sync Pending Now** and say so | «بدون ما أسوي شي، الطلب انرسل للعيادة وصار متزامن.» | "Without me doing anything, the request was sent to the clinic and is now synced." |
| 7 | 68–85 s | Ali's face, or the README's Roadmap on GitHub | «هسه نبض يحتاج كمبيوتر قوي وموديل من Google. هدفي بسنة الزمالة: يشتغل على أجهزة رخيصة بموديلات مفتوحة، ويفهم لهجتنا العراقية. الكود مفتوح للكل.» | "Today Nabd needs a strong computer and a Google model. My goal for the fellowship year: run it on cheap devices with open models, in our Iraqi dialect. The code is open for everyone." |

**Optional extra shot (only if it works on the laptop that day, do not fake it):** while still offline, ask «يا يوم تلقحون الأطفال؟» and show the answer with the **On-Device · Gemini Nano** badge. If Gemini Nano is not ready on the laptop, skip this shot.

**Rules for the video**
- Record it in one real take per shot. No edited screens, no fake badges.
- Do not say "AI doctor", "diagnosis" or "100% secure". Say "clinic information and booking only".
- Say "submitted to the Google hackathon", not "won".
