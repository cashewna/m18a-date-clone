import { kvs as storage } from '@forge/kvs';

// Key Value Store
// stores a list of plan summaries [{ id, name, description, accessedAt }] under PLAN_INDEX_KEY:
const PLAN_INDEX_KEY = 'plan-index';
// each plan stored under 'id' key
/*   
plan {
  id: string,
  name: string,
  description: string,
  timeRange: { 
    startDate: string,
    endDate: string},
  planConfig: {
    workingDays: number[],
    hoursPerDay: number,
    nonWorkingDates: string[]
  },
  teamMembers: [],
  tasks: [],
  createdAt: string,
  updatedAt: string,
}
* dates stored as 'yyyy-mm-dd'; created/updated/accessedAt stored as new Date().toISOString()
*/

export const planService = {
  async create({ name, description, timeRange, planConfig }) {
    const id = `plan-${Date.now()}`;
    const plan = {
      id,
      name,
      description,
      timeRange: timeRange || { startDate: null, endDate: null },
      planConfig: planConfig || {
        workingDays: [1, 2, 3, 4, 5],
        hoursPerDay: 8,
      },
      teamMembers: [],
      tasks: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await storage.set(id, plan);

    const index = (await storage.get(PLAN_INDEX_KEY)) || [];
    const now = new Date().toISOString();
    index.push({ id, name, description, accessedAt: now });
    await storage.set(PLAN_INDEX_KEY, index);

    return plan;
  },

  async getAll() {
    const index = (await storage.get(PLAN_INDEX_KEY)) || [];
    return index;
  },

  async getById(planId) {
    const plan = await storage.get(planId);
    if (plan) {
      const index = (await storage.get(PLAN_INDEX_KEY)) || [];
      const entry = index.find((e) => e.id === planId);
      if (entry) {
        entry.accessedAt = new Date().toISOString();
        await storage.set(PLAN_INDEX_KEY, index);
      }
    }
    return plan;
  },

  async update(planId, updates) {
    const plan = await storage.get(planId);
    if (!plan) throw new Error('Plan not found');

    const updated = { ...plan, ...updates, updatedAt: new Date().toISOString() };
    await storage.set(planId, updated);

    if (updates.name || updates.description) {
      const index = (await storage.get(PLAN_INDEX_KEY)) || [];
      const entry = index.find((e) => e.id === planId);
      if (entry) {
        if (updates.name) entry.name = updates.name;
        if (updates.description !== undefined) entry.description = updates.description;
        await storage.set(PLAN_INDEX_KEY, index);
      }
    }

    return updated;
  },

  async remove(planId) {
    await storage.delete(planId);

    const index = (await storage.get(PLAN_INDEX_KEY)) || [];
    const filtered = index.filter((e) => e.id !== planId);
    await storage.set(PLAN_INDEX_KEY, filtered);
  },
};
