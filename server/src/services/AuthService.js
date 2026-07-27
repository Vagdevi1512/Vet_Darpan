const UserRepository = require('../repositories/UserRepository');
const OtpService = require('./OtpService');
const TokenService = require('./TokenService');
const { hashPassword, comparePassword, hashToken, generateOtp } = require('../utils/hash');
const ApiError = require('../utils/ApiError');

const MOBILE_RE = /^\+?[1-9]\d{9,14}$/;

class AuthService {
  async register({ mobile_number, name, email, password }) {
    if (!MOBILE_RE.test(mobile_number)) {
      throw new ApiError(400, 'INVALID_MOBILE', 'Mobile number must be a valid E.164 number.');
    }
    if (!password || password.length < 8) {
      throw new ApiError(400, 'WEAK_PASSWORD', 'Password must be at least 8 characters.');
    }
    const existing = await UserRepository.findByMobile(mobile_number);
    if (existing) {
      throw new ApiError(409, 'MOBILE_EXISTS', 'Mobile number already registered.');
    }
    const password_hash = await hashPassword(password);
    const user = await UserRepository.create({
      mobile_number,
      name,
      email: email || null,
      password_hash,
      role: 'FARMER',
      mobile_verified: false,
    });
    const otp = await OtpService.issue(user, 'REGISTER');
    return { mobile_number, otp_debug: otp };
  }

  async verifyRegistration({ mobile_number, otp }) {
    const user = await UserRepository.findByMobile(mobile_number);
    if (!user) throw new ApiError(404, 'USER_NOT_FOUND', 'User not found.');
    await OtpService.verify(user, otp, 'REGISTER');
    await UserRepository.update(mobile_number, { mobile_verified: true });
    const refreshed = await UserRepository.findByMobile(mobile_number);
    return refreshed;
  }

  async resendOtp({ mobile_number, purpose }) {
    const user = await UserRepository.findByMobile(mobile_number);
    if (!user) throw new ApiError(404, 'USER_NOT_FOUND', 'User not found.');
    const otp = await OtpService.issue(user, purpose === 'RESET' ? 'RESET' : 'REGISTER');
    return { otp_debug: otp };
  }

  async login({ mobile_number, password }) {
    const user = await UserRepository.findByMobile(mobile_number);
    if (!user) throw new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid mobile number or password.');
    const ok = await comparePassword(password, user.password_hash);
    if (!ok) throw new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid mobile number or password.');
    if (!user.active) throw new ApiError(403, 'ACCOUNT_DEACTIVATED', 'Account deactivated. Contact administrator.');
    if (!user.mobile_verified) throw new ApiError(403, 'MOBILE_NOT_VERIFIED', 'Please verify your mobile number first.');
    return user;
  }

  async googleDemoLogin({ name, email }) {
    if (!email) throw new ApiError(400, 'EMAIL_REQUIRED', 'Email is required for demo Google login.');
    const googleId = `demo-${email}`;
    let user = await UserRepository.findByGoogleId(googleId);
    if (!user) {
      // Demo accounts get a synthetic mobile number placeholder until the
      // user adds a real one via /profile (per SRS AF-01A).
      const syntheticMobile = `+91${String(Math.floor(7000000000 + Math.random() * 999999999)).slice(0, 10)}`;
      user = await UserRepository.create({
        mobile_number: syntheticMobile,
        name: name || 'Google User',
        email,
        google_id: googleId,
        role: 'FARMER',
        mobile_verified: false,
        email_verified: true,
      });
    }
    return user;
  }

  async forgotPassword({ mobile_number }) {
    const user = await UserRepository.findByMobile(mobile_number);
    if (!user) throw new ApiError(404, 'USER_NOT_FOUND', 'No account with this mobile number.');
    const otp = await OtpService.issue(user, 'RESET');
    return { otp_debug: otp };
  }

  async verifyForgotPassword({ mobile_number, otp }) {
    const user = await UserRepository.findByMobile(mobile_number);
    if (!user) throw new ApiError(404, 'USER_NOT_FOUND', 'User not found.');
    await OtpService.verify(user, otp, 'RESET');
    const resetToken = generateOtp() + generateOtp(); // 12-char random token
    await UserRepository.update(mobile_number, {
      reset_token_hash: hashToken(resetToken),
      reset_token_expires_at: new Date(Date.now() + 10 * 60 * 1000),
    });
    return resetToken;
  }

  async resetPassword({ mobile_number, reset_token, new_password }) {
    if (!new_password || new_password.length < 8) {
      throw new ApiError(400, 'WEAK_PASSWORD', 'Password must be at least 8 characters.');
    }
    const user = await UserRepository.findByMobile(mobile_number);
    if (!user || !user.reset_token_hash) {
      throw new ApiError(400, 'RESET_TOKEN_INVALID', 'Invalid or expired reset token.');
    }
    if (new Date(user.reset_token_expires_at).getTime() < Date.now()) {
      throw new ApiError(400, 'RESET_TOKEN_EXPIRED', 'Reset token expired. Please start again.');
    }
    if (hashToken(reset_token) !== user.reset_token_hash) {
      throw new ApiError(400, 'RESET_TOKEN_INVALID', 'Invalid reset token.');
    }
    const password_hash = await hashPassword(new_password);
    await UserRepository.update(mobile_number, {
      password_hash,
      reset_token_hash: null,
      reset_token_expires_at: null,
    });
  }

  async logout(refreshToken) {
    if (refreshToken) await TokenService.revoke(refreshToken);
  }
}

module.exports = new AuthService();
