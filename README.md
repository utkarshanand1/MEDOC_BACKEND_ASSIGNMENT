# OPD Token Allocation Engine

## Backend Intern Assignment

---

## 1. Problem Overview

Hospitals operate Out Patient Department (OPD) consultations in fixed time slots per doctor (for example, 9–10 AM, 10–11 AM).  
Each slot has a **hard capacity**, but real-world OPD operations involve variability such as:

- Multiple booking sources (online, walk-in, paid priority, follow-up)
- Emergency patient insertions
- Cancellations and no-shows
- Doctor delays

The objective of this assignment is to design and implement a **backend token allocation engine** that enforces slot limits while dynamically adapting to real-world conditions.

---

## 2. Assumptions

- Each doctor operates in fixed one-hour time slots
- Each slot has:
  - `capacity` (hard limit)
  - `overbookLimit` (elastic buffer for emergencies / no-shows)
- Token allocation is handled per slot
- Authentication and UI are out of scope
- In-memory storage is used for simplicity (can be replaced by DB/Redis)

---

## 3. System Design Overview

### Core Entities

**Doctor**
- doctorId
- name

**Slot**
- slotId
- doctorId
- startTime
- endTime
- capacity
- overbookLimit

**Token**
- tokenId
- patientId
- slotId
- source
- priority
- status (CONFIRMED / WAITING / CANCELLED / NO_SHOW)

---

## 4. Token Sources & Priority Model

Each token source is assigned a priority score to enable deterministic scheduling.

| Source          | Priority |
|-----------------|----------|
| Emergency       | 100      |
| Paid Priority   | 90       |
| Follow-up       | 70       |
| Walk-in         | 50       |
| Online Booking  | 40       |

Tokens are ordered by:
1. Priority (descending)
2. Arrival time (ascending)

---

## 5. Allocation Algorithm

Each slot maintains two queues:

- **Confirmed Queue** (size ≤ capacity)
- **Waiting Queue** (overflow, sorted by priority)

### Allocation Logic

1. If confirmed queue has available capacity → token is confirmed
2. If confirmed queue is full but within overbook limit:
   - Higher-priority token can replace a lower-priority confirmed token
3. Otherwise, token is placed in the waiting queue

### Pseudocode

If confirmed < capacity:
confirm token
Else if confirmed < capacity + overbookLimit:
if token.priority > lowestConfirmed.priority:
move lowestConfirmed to waiting
confirm token
else:
add token to waiting
Else:
add token to waiting


---

## 6. Dynamic Reallocation Handling

### Cancellations
- Cancelled tokens are removed
- Highest-priority waiting token is promoted if space is available

### No-Shows
- After a configurable grace period
- Token is marked NO_SHOW
- Slot is reallocated from waiting queue

### Emergency Insertions
- Emergency tokens always have the highest priority
- Can displace low-priority confirmed tokens within overbook limits

---

## 7. API Design (Conceptual)

### Create Token
`POST /tokens`

```json
{
  "patient_id": "P1",
  "doctor_id": "D1",
  "slot_id": "D1_09_10",
  "source": "WALK_IN"
}
Emergency Token
POST /tokens/emergency

Cancel Token
DELETE /tokens/{token_id}

Slot Status
GET /slots/{slot_id}/status

8. Edge Cases Covered
Emergency arrival when slot is full

Priority-based displacement

Multiple no-shows

Slot overbooking limits

Waiting queue starvation prevention

9. Failure Handling & Trade-offs
Scenario	Handling
Concurrent allocation	Slot-level isolation
Duplicate requests	Idempotent token creation
System restart	State reloadable from DB
Emergency misuse	Overbook cap
Trade-offs
Priority-based scheduling simplifies logic

Limited overbooking balances elasticity and trust

In-memory design prioritizes clarity over persistence

10. Simulation
A simulation script demonstrates:

Multiple token sources

Emergency insertion

Priority-based reallocation

Final confirmed and waiting states

This validates real-world OPD behavior within slot constraints.

11. Future Improvements
Persistent storage using Redis or SQL

No-show prediction using historical data

Doctor delay propagation logic

Analytics and reporting dashboards
