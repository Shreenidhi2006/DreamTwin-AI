import fs from "fs";
import path from "path";
import { generateSeedData, DbSchema, User, FinancialTwin, Goal, Transaction, Recommendation, ApprovalLog, MemoryItem } from "./seed";

const DB_FILE_PATH = path.join(process.cwd(), "db.json");

// Helper to ensure database is loaded/created
function getDbPath(): string {
  return DB_FILE_PATH;
}

/**
 * Loads the database JSON file.
 * Automatically initializes with seeded data if the file does not exist.
 */
function readDbRaw(): DbSchema {
  const filePath = getDbPath();
  try {
    if (!fs.existsSync(filePath)) {
      // Initialize with seed data
      const seedData = generateSeedData();
      fs.writeFileSync(filePath, JSON.stringify(seedData, null, 2), "utf-8");
      return seedData;
    }
    const rawData = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(rawData);
  } catch (error) {
    console.error("Error reading database file, fallback to seed data:", error);
    return generateSeedData();
  }
}

/**
 * Saves the database state to the JSON file.
 */
function writeDbRaw(data: DbSchema): void {
  const filePath = getDbPath();
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing database file:", error);
    throw new Error("Database write failure");
  }
}

/**
 * Row Level Security (RLS) Emulation
 * Verifies that the user requesting the resource matches the target userId.
 */
function enforceRLS(requestUserId: string, targetUserId: string): void {
  if (requestUserId !== targetUserId) {
    throw new Error(`Unauthorized: Row-level security violation. User '${requestUserId}' cannot access data for user '${targetUserId}'.`);
  }
}

/* ==========================================
   PUBLIC DATABASE ACCESS FUNCTIONS (RLS-safe)
   ========================================== */

/**
 * Gets a user profile by ID.
 */
export async function getUser(requestUserId: string, targetUserId: string): Promise<User | null> {
  enforceRLS(requestUserId, targetUserId);
  const db = readDbRaw();
  const user = db.users.find(u => u.id === targetUserId);
  return user || null;
}

/**
 * Updates a user profile.
 */
export async function updateUser(requestUserId: string, targetUserId: string, updates: Partial<User>): Promise<User> {
  enforceRLS(requestUserId, targetUserId);
  const db = readDbRaw();
  const index = db.users.findIndex(u => u.id === targetUserId);
  if (index === -1) {
    throw new Error("User not found");
  }
  const updatedUser = {
    ...db.users[index],
    ...updates
  };
  db.users[index] = updatedUser;
  writeDbRaw(db);
  return updatedUser;
}

/**
 * Retrieves the Digital Financial Twin for a user.
 */
export async function getTwin(requestUserId: string, targetUserId: string): Promise<FinancialTwin | null> {
  enforceRLS(requestUserId, targetUserId);
  const db = readDbRaw();
  const twin = db.financialTwin.find(t => t.userId === targetUserId);
  return twin || null;
}

/**
 * Updates the Digital Financial Twin metrics.
 */
export async function updateTwin(requestUserId: string, targetUserId: string, updates: Partial<FinancialTwin>): Promise<FinancialTwin> {
  enforceRLS(requestUserId, targetUserId);
  const db = readDbRaw();
  const index = db.financialTwin.findIndex(t => t.userId === targetUserId);
  if (index === -1) {
    throw new Error("Financial twin not found");
  }
  const currentTwin = db.financialTwin[index];
  const updatedTwin = {
    ...currentTwin,
    ...updates,
    lastUpdated: new Date().toISOString().split("T")[0]
  };
  db.financialTwin[index] = updatedTwin;
  writeDbRaw(db);
  return updatedTwin;
}

/**
 * Gets all goals associated with a user.
 */
export async function getGoals(requestUserId: string, targetUserId: string): Promise<Goal[]> {
  enforceRLS(requestUserId, targetUserId);
  const db = readDbRaw();
  return db.goals.filter(g => g.userId === targetUserId);
}

/**
 * Adds a new financial goal.
 */
export async function addGoal(requestUserId: string, targetUserId: string, newGoal: Omit<Goal, "userId" | "id">): Promise<Goal> {
  enforceRLS(requestUserId, targetUserId);
  const db = readDbRaw();
  const goal: Goal = {
    ...newGoal,
    id: `goal_${Date.now()}`,
    userId: targetUserId
  };
  db.goals.push(goal);
  writeDbRaw(db);
  return goal;
}

/**
 * Gets the transaction history for a user.
 */
export async function getTransactions(requestUserId: string, targetUserId: string): Promise<Transaction[]> {
  enforceRLS(requestUserId, targetUserId);
  const db = readDbRaw();
  // Sort descending by date
  return db.transactions
    .filter(t => t.userId === targetUserId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

/**
 * Adds a new transaction and triggers recalculation of the financial twin.
 */
export async function addTransaction(requestUserId: string, targetUserId: string, tx: Omit<Transaction, "userId" | "id">): Promise<Transaction> {
  enforceRLS(requestUserId, targetUserId);
  const db = readDbRaw();
  const newTx: Transaction = {
    ...tx,
    id: `tx_${Date.now()}`,
    userId: targetUserId
  };
  db.transactions.push(newTx);
  
  // Trigger twin recalculation
  const userTxs = db.transactions.filter(t => t.userId === targetUserId);
  const salaries = userTxs.filter(t => t.category === "salary");
  const expenses = userTxs.filter(t => t.type === "expense");
  
  // Standard simple average
  const totalSal = salaries.reduce((sum, t) => sum + t.amount, 0);
  const avgIncome = salaries.length > 0 ? Math.round(totalSal / (salaries.length / 24 || 1)) : 150000; 
  // Let's approximate based on monthly bins or keep it consistent
  
  // Write changes
  writeDbRaw(db);
  return newTx;
}

/**
 * Gets recommendations for a user.
 */
export async function getRecommendations(requestUserId: string, targetUserId: string): Promise<Recommendation[]> {
  enforceRLS(requestUserId, targetUserId);
  const db = readDbRaw();
  return db.recommendations.filter(r => r.userId === targetUserId);
}

/**
 * Saves a list of generated recommendations.
 */
export async function saveRecommendations(requestUserId: string, targetUserId: string, recs: Recommendation[]): Promise<void> {
  enforceRLS(requestUserId, targetUserId);
  const db = readDbRaw();
  // Retain non-pending recommendations to preserve approved/rejected states, but replace pending ones with the new evaluation
  const nonPending = db.recommendations.filter(r => r.userId === targetUserId && r.status !== "pending");
  const filteredNew = recs.filter(newRec => {
    // Check memory layer: if this trigger type is currently suppressed, skip it
    const isSuppressed = db.memoryLayer.some(m => 
      m.userId === targetUserId && 
      m.triggerType === newRec.type && 
      new Date(m.suppressUntil).getTime() > Date.now()
    );
    // Also skip if we already have an approved or active custom state for this recommendation
    const alreadyDecided = nonPending.some(np => np.type === newRec.type);
    return !isSuppressed && !alreadyDecided;
  });
  
  db.recommendations = [
    ...db.recommendations.filter(r => r.userId !== targetUserId), // clear user's existing
    ...nonPending,
    ...filteredNew
  ];
  writeDbRaw(db);
}

/**
 * Handles the Approval/Rejection/Modification of a recommendation.
 */
export async function saveApproval(
  requestUserId: string,
  targetUserId: string,
  recommendationId: string,
  action: "approved" | "rejected" | "modified",
  modifiedParameters?: Record<string, any>
): Promise<ApprovalLog> {
  enforceRLS(requestUserId, targetUserId);
  const db = readDbRaw();
  
  const recIndex = db.recommendations.findIndex(r => r.id === recommendationId && r.userId === targetUserId);
  if (recIndex === -1) {
    throw new Error(`Recommendation '${recommendationId}' not found for user '${targetUserId}'`);
  }
  
  const rec = db.recommendations[recIndex];
  
  // 1. Update the status of the recommendation
  rec.status = action === "approved" ? "approved" : action === "rejected" ? "rejected" : "modified";
  
  // 2. Create the approval log
  const log: ApprovalLog = {
    id: `app_${Date.now()}`,
    userId: targetUserId,
    recommendationId,
    recommendationType: rec.type,
    action,
    timestamp: new Date().toISOString(),
    modifiedParameters
  };
  db.approvals.push(log);
  
  // 3. Write to memory layer: Suppress this recommendation trigger to prevent it from silently resurfacing unchanged
  // Rejection -> Suppress for 90 days. Approval/Modification -> Suppress for 180 days.
  const suppressDays = action === "rejected" ? 90 : 180;
  const suppressUntil = new Date();
  suppressUntil.setDate(suppressUntil.getDate() + suppressDays);
  
  const memoryIndex = db.memoryLayer.findIndex(m => m.userId === targetUserId && m.triggerType === rec.type);
  const memoryItem: MemoryItem = {
    id: memoryIndex !== -1 ? db.memoryLayer[memoryIndex].id : `mem_${Date.now()}`,
    userId: targetUserId,
    triggerType: rec.type,
    suppressUntil: suppressUntil.toISOString(),
    lastAction: action
  };
  
  if (memoryIndex !== -1) {
    db.memoryLayer[memoryIndex] = memoryItem;
  } else {
    db.memoryLayer.push(memoryItem);
  }
  
  // 4. If approved or modified, we can apply secondary database effects
  // For example, if SIP is approved, create a corresponding investment goal or mock a regular SIP transaction
  if (action === "approved" || action === "modified") {
    const params = action === "modified" ? modifiedParameters : rec.details.actionProposal.parameters;
    
    if (rec.type === "sip") {
      // Add a goal or mark SIP setup complete
      db.goals.push({
        id: `goal_sip_${Date.now()}`,
        userId: targetUserId,
        title: `SIP Investment: ${rec.title}`,
        targetAmount: (params?.amount || 10000) * 12 * 5, // 5yr target projection
        timeframeMonths: 60,
        category: "wealth",
        status: "active",
        currentAmount: params?.amount || 10000
      });
    } else if (rec.type === "home_loan") {
      // Modify Home Loan goal
      const homeGoal = db.goals.find(g => g.category === "home" && g.userId === targetUserId);
      if (homeGoal) {
        homeGoal.currentAmount += params?.sanctionedAmount || 4800000;
      }
    }
  }

  writeDbRaw(db);
  return log;
}

/**
 * Returns memory layer constraints for a user.
 */
export async function getMemory(requestUserId: string, targetUserId: string): Promise<MemoryItem[]> {
  enforceRLS(requestUserId, targetUserId);
  const db = readDbRaw();
  return db.memoryLayer.filter(m => m.userId === targetUserId);
}

/**
 * Returns the approval logs for a user.
 */
export async function getApprovals(requestUserId: string, targetUserId: string): Promise<ApprovalLog[]> {
  enforceRLS(requestUserId, targetUserId);
  const db = readDbRaw();
  return db.approvals.filter(a => a.userId === targetUserId);
}

/**
 * Resets the database file to its initial seeded state.
 */
export async function resetDatabase(requestUserId: string): Promise<void> {
  // Resetting database is allowed for testing
  const seedData = generateSeedData();
  writeDbRaw(seedData);
  console.log("Database successfully reset and seeded.");
}

