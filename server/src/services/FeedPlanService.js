const FeedPlanRepository = require('../repositories/FeedPlanRepository');
const BreedFormulaRepository = require('../repositories/BreedFormulaRepository');
const OptimizerSelectionService = require('./OptimizerSelectionService');
const bus = require('../events/ApplicationEventBus');
const ApiError = require('../utils/ApiError');

class FeedPlanService {
  async optimize(payload) {
    const { animal, requirements } = payload;
    return OptimizerSelectionService.generate({
      has_stock: payload.has_stock,
      available_stock: payload.available_stock || [],
      requirements,
      state: payload.state,
      district: payload.district,
      animal,
    });
  }

  async save(userMobile, payload) {
    const breed = await BreedFormulaRepository.findById(payload.animal.breed_id);
    if (!breed) throw new ApiError(404, 'BREED_NOT_FOUND', 'Breed not found.');

    const planData = {
      user_mobile: userMobile,
      breed_id: breed.id,
      breed_name: breed.name,
      body_weight_kg: payload.animal.body_weight_kg,
      lactation_stage: payload.animal.lactation_stage,
      actual_milk_yield_l: payload.animal.actual_milk_yield_l,
      expected_milk_yield_l: payload.requirements.expected_milk_yield_l,
      daily_protein_g: payload.requirements.daily_protein_g,
      daily_energy_mj: payload.requirements.daily_energy_mj,
      daily_calcium_g: payload.requirements.daily_calcium_g,
      daily_phosphorus_g: payload.requirements.daily_phosphorus_g,
      optimizer_type: payload.optimizer_type,
      plan_duration_days: payload.plan_duration_days,
      total_cost: payload.total_cost,
    };
    const items = (payload.items || []).map((it) => ({
      ingredient_id: it.ingredient_id,
      ingredient_name: it.name,
      kg_per_feed: it.kg_per_feed,
      kg_per_day: it.kg_per_day,
      source: it.source,
      cost_per_day: it.cost_per_day,
    }));

    const plan = await FeedPlanRepository.createWithItems(planData, items);

    bus.emit('FEED_PLAN_GENERATED', {
      user_mobile: userMobile,
      region: payload.state || null,
      reference_id: plan.id,
      metadata: { optimizer_type: payload.optimizer_type, breed: breed.name },
    });

    return plan.id;
  }

  async get(id) {
    const plan = await FeedPlanRepository.findById(id);
    if (!plan) throw new ApiError(404, 'PLAN_NOT_FOUND', 'Feed plan not found.');
    return plan;
  }

  // Soft delete (active=false). Owner FARMER or ADMIN only - matches the
  // confirmation-modal delete action in the Feed Plan History wireframe.
  async remove(id, requestingUser) {
    const plan = await FeedPlanRepository.findById(id);
    if (!plan) throw new ApiError(404, 'PLAN_NOT_FOUND', 'Feed plan not found.');
    const isOwner = plan.user_mobile === requestingUser.mobile_number;
    const isAdmin = requestingUser.role === 'ADMIN';
    if (!isOwner && !isAdmin) {
      throw new ApiError(403, 'FORBIDDEN', 'Access denied. You can only delete your own feed plans.');
    }
    await FeedPlanRepository.softDelete(id);
    return { message: 'Feed plan deleted.' };
  }

  async list({ userMobile, scopeAll, page = 1, limit = 10 }) {
    const offset = (page - 1) * limit;
    const { rows, count } = await FeedPlanRepository.list({ userMobile, scopeAll, offset, limit });
    return {
      plans: rows.map((p) => ({
        id: p.id,
        breed_name: p.breed_name,
        optimizer_type: p.optimizer_type,
        plan_duration_days: p.plan_duration_days,
        total_cost: p.total_cost,
        created_at: p.createdAt,
      })),
      total: count,
      page: Number(page),
      limit: Number(limit),
    };
  }
}

module.exports = new FeedPlanService();
