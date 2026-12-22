# One Search: the simple script (about 2 minutes)

This replaces the voice-over in [SHOOT-SCRIPT.md](SHOOT-SCRIPT.md), and it needs none of the props there. Reset, backup steps, recording
tips and the YouTube text are still there. Drop the "re-enactment" sentence from the YouTube text, since there is no re-enactment here.

Request keys (PRR-…) change after a demo reset; the titles do not.

| Say | Show and do |
|---|---|
| "Hey, I'm [name]. Imagine I'm the records officer for a small city. When people want something the city holds, like a report or a traffic camera video, they write to me, and by law I have to answer in a few days." | You on camera |
| "Today someone wants the video from a red light camera, for one corner, on one morning. And here's a second request, with a different title, from somebody else. It's the very same video." | PRR-195, "Red light camera video, Narragansett & Fullerton, 16 Sep 2019 (4:00 am)". Then PRR-198, "Video footage request: Fullerton & Narragansett". Hold on the title and description of each |
| "When requests keep coming in, that's really easy to miss. So we go looking for the same video all over again, while everyone else waits." | **Queues** → **One Search**, slow scroll down the Open list |
| "That's why we built One Search. It lives inside Jira, and I can just ask our Rovo agent: which requests can one search answer?" | Click **Ask One Search**. It sends the question by itself. Cut the wait |
| "It found the two people who want the same video. And it noticed that this other request, for the same corner, is for a different hour, so it keeps that one separate." | Hold on the red light camera group, then on the note about the 3:00 am request |
| "I say yes. It shows me exactly what it's about to create, I confirm, and now there's one task for both people." | Type `Yes, start the red light video search.` → send → hold on **Please review** → **Confirm selected** → hold on the "has been started" message |
| "So we look once. I attach what we found, and One Search has already written a reply to each person. I read them, and I press release. Nothing goes out without me." | Click the new task in the Rovo answer. Drag in the `red-light-camera-video…txt` file, reload. **Release to 2 requests** → hold on both replies |
| "I can also publish it, so anyone can find it." | Leave **Publish in the reading room** ticked → **Release** → open the page linked in the panel |
| "So when the next person asks for that video, the answer is already there. I just send them the link." | The new request (sent off camera, see prep). Hold on **Published**, then **Review reply**, hold on the link |
| "Some people send a long letter asking for lots of things at once. One Search splits it into a list, shows me what's already public, and works out the date I have to answer by, skipping holidays." | PRR-207, "Red light and speed camera data". Hold on the due date and the list. Click **How it’s counted**, hold, **Done** |
| "And if I'm working in another AI assistant, I can ask it what's due, through Atlassian's MCP server." | Claude Code: type `What records requests are due this week in PRR?` Hold on the answer |
| "One Search. Five people ask and the city searches once." | `cards/end.png` |

**Bonus on screen:** the Rovo agent (Best Agents) must be on screen, answering, well before 1:00. If the film runs long, cut the MCP row first.

## Prep

1. Don't reset: the project is ready. Reset (see the shoot script) only if a take goes wrong after **Confirm selected** or **Release**.
2. Click through each page once so the first-run tour is out of the way. Put the stand-in file, `scripts/measure/red-light-camera-video-fullerton-narragansett-2019-09-16-0400.txt`, on the desktop.
3. Rehearse the Rovo question as often as you like: it only reads. If the answer leaves out the 3:00 am request, start a new chat and ask again before saying yes.
4. After **Release** and before the next row, off camera, send this in the customer portal, then wait about 10 seconds:
   - Summary: `Red light camera video, Fullerton & Narragansett`
   - Description: `Requesting the red light camera video for Fullerton Ave and Narragansett Ave on September 16, 2019, between 4:00 and 4:30 AM, for an insurance claim.`
5. Connect Claude Code to the MCP server before filming (command in the shoot script), so there is no sign-in on camera.
6. Crop the address bar. Blur your avatar and name, and the "Referencing" line in Rovo.
