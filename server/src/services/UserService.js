const UserRepository = require('../repositories/UserRepository');
const ApiError = require('../utils/ApiError');

function toPublic(user) {
  return {
    mobile_number: user.mobile_number,
    name: user.name,
    email: user.email,
    role: user.role,
    state: user.state,
    district: user.district,
    mobile_verified: user.mobile_verified,
    active: user.active,
    created_at: user.createdAt,
  };
}

class UserService {
  async getProfile(mobile) {
    const user = await UserRepository.findByMobile(mobile);
    if (!user) throw new ApiError(404, 'USER_NOT_FOUND', 'User not found.');
    return toPublic(user);
  }

  async updateProfile(mobile, { name, email, state, district }) {
    const data = {};
    if (name !== undefined) data.name = name;
    if (email !== undefined) data.email = email;
    if (state !== undefined) data.state = state;
    if (district !== undefined) data.district = district;
    await UserRepository.update(mobile, data);
    return this.getProfile(mobile);
  }

  async list({ role, active, page = 1, limit = 20 }) {
    const offset = (page - 1) * limit;
    const { rows, count } = await UserRepository.list({ role, active, offset, limit });
    return { users: rows.map(toPublic), total: count, page: Number(page), limit: Number(limit) };
  }

  async changeRole(mobile, role) {
    if (!['FARMER', 'VET_EXPERT', 'ADMIN'].includes(role)) {
      throw new ApiError(400, 'INVALID_ROLE', 'Role must be FARMER, VET_EXPERT, or ADMIN.');
    }
    const user = await UserRepository.findByMobile(mobile);
    if (!user) throw new ApiError(404, 'USER_NOT_FOUND', 'User not found.');
    await UserRepository.update(mobile, { role });
    return this.getProfile(mobile);
  }

  async setActive(mobile, active) {
    const user = await UserRepository.findByMobile(mobile);
    if (!user) throw new ApiError(404, 'USER_NOT_FOUND', 'User not found.');
    await UserRepository.update(mobile, { active });
    return this.getProfile(mobile);
  }
}

module.exports = new UserService();
