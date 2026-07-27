const { FeedPlan, FeedPlanItem, sequelize } = require('../models');

class FeedPlanRepository {
  async createWithItems(planData, items) {
    return sequelize.transaction(async (t) => {
      const plan = await FeedPlan.create(planData, { transaction: t });
      if (items.length) {
        await FeedPlanItem.bulkCreate(
          items.map((it) => ({ ...it, feed_plan_id: plan.id })),
          { transaction: t }
        );
      }
      return plan;
    });
  }

  findById(id) {
    return FeedPlan.findByPk(id, { include: [{ model: FeedPlanItem, as: 'items' }] });
  }

  async list({ userMobile, scopeAll, offset = 0, limit = 10 }) {
    const where = scopeAll ? { active: true } : { user_mobile: userMobile, active: true };
    const { rows, count } = await FeedPlan.findAndCountAll({
      where,
      offset,
      limit,
      order: [['createdAt', 'DESC']],
    });
    return { rows, count };
  }

  // Soft delete only (SRS §2.5 - no hard deletes). The plan remains
  // reachable via findById (consistent with ingredient/crop deactivation)
  // for historical/audit lookup, but drops out of list().
  softDelete(id) {
    return FeedPlan.update({ active: false }, { where: { id } });
  }

  countAll() {
    return FeedPlan.count();
  }

  countByOptimizerType() {
    return FeedPlan.findAll({
      attributes: ['optimizer_type', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
      group: ['optimizer_type'],
      raw: true,
    });
  }
}

module.exports = new FeedPlanRepository();
