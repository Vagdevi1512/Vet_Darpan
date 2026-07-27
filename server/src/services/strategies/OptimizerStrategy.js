// Strategy interface (SRS §7.6.4 Strategy Pattern - Runtime Optimizer
// Selection). Concrete strategies implement `run(context)` and return
// { optimizer_type, plan_duration_days, items, total_cost, notification }
// or throw an ApiError(422, 'INFEASIBLE'|'NO_PRICES', ...).
class OptimizerStrategy {
  // eslint-disable-next-line no-unused-vars
  async run(context) {
    throw new Error('OptimizerStrategy.run must be implemented by subclass');
  }
}

module.exports = OptimizerStrategy;
