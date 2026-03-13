import Resolver from '@forge/resolver';
import { planService } from './services/planService';

const resolver = new Resolver();

resolver.define('createPlan', async (req) => {
  const { name, description, timeRange, planConfig } = req.payload;
  return await planService.create({ name, description, timeRange, planConfig });
});

resolver.define('getPlans', async () => {
  return await planService.getAll();
});

resolver.define('getPlan', async (req) => {
  const { planId } = req.payload;
  return await planService.getById(planId);
});

resolver.define('updatePlan', async (req) => {
  const { planId, updates } = req.payload;
  return await planService.update(planId, updates);
});

resolver.define('deletePlan', async (req) => {
  const { planId } = req.payload;
  await planService.remove(planId);
  return { success: true };
});

export const handler = resolver.getDefinitions();
