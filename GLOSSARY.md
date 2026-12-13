# Calendar

A monthly calendar written in place, like a paper wall calendar, and shared as an image. Everything stays in the person's own browser.

## Language

**Day**:
One date of the calendar, shown as a cell of the **Shown Month**. A Day holds at most one **Note**.
_Avoid_: date cell, slot, entry

**Note**:
The free text a person writes on one **Day**, of any length. An empty Note is no Note.
_Avoid_: event, entry, memo, reminder

**Shown Month**:
The month currently on screen, which the **Month Image** reproduces. It opens on **Today's Month** unless the address names another.
_Avoid_: current month, active month, selected month

**Today's Month**:
The month that holds today's date. It may or may not be the **Shown Month**.
_Avoid_: current month, this month

**Month Image**:
The landscape picture of the **Shown Month** with its **Notes**, in the language and theme on screen.
_Avoid_: export, screenshot, snapshot

**Share**:
Sending the **Month Image** out of the device: copying it, downloading it or handing it to the device's share menu.
_Avoid_: export, send
