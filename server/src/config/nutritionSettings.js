// Static settings (see data/nutrition_settings.json for notes).
const settings = require('../../data/nutrition_settings.json');
module.exports = settings.ration_structure;
module.exports.yieldEstimate = settings.yield_estimate;
