import { body, param, query, validationResult } from 'express-validator';

export const validateRequest = (req: any, res: any, next: any) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }
  next();
};

export const registerValidation = [
  body('username')
    .trim()
    .notEmpty()
    .withMessage('用户名不能为空')
    .isLength({ min: 3, max: 50 })
    .withMessage('用户名长度必须在3-50个字符之间'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('邮箱不能为空')
    .isEmail()
    .withMessage('邮箱格式不正确'),
  body('password')
    .notEmpty()
    .withMessage('密码不能为空')
    .isLength({ min: 6 })
    .withMessage('密码长度至少6个字符'),
  body('name')
    .trim()
    .notEmpty()
    .withMessage('姓名不能为空'),
  body('role')
    .optional()
    .isIn(['MARKETING_MANAGER', 'CHANNEL_MANAGER', 'CHANNEL_PARTNER'])
    .withMessage('角色必须是 MARKETING_MANAGER、CHANNEL_MANAGER 或 CHANNEL_PARTNER'),
  validateRequest
];

export const loginValidation = [
  body('username')
    .trim()
    .notEmpty()
    .withMessage('用户名不能为空'),
  body('password')
    .notEmpty()
    .withMessage('密码不能为空'),
  validateRequest
];

export const activityValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('活动名称不能为空')
    .isLength({ max: 200 })
    .withMessage('活动名称不能超过200个字符'),
  body('type')
    .trim()
    .notEmpty()
    .withMessage('活动类型不能为空'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('活动描述不能为空'),
  body('budget')
    .notEmpty()
    .withMessage('预算不能为空')
    .isNumeric()
    .withMessage('预算必须是数字')
    .isFloat({ min: 0 })
    .withMessage('预算必须大于等于0'),
  body('year')
    .notEmpty()
    .withMessage('年份不能为空')
    .isInt({ min: 2020, max: 2030 })
    .withMessage('年份必须在2020-2030之间'),
  body('quarter')
    .notEmpty()
    .withMessage('季度不能为空')
    .isInt({ min: 1, max: 4 })
    .withMessage('季度必须在1-4之间'),
  body('region')
    .trim()
    .notEmpty()
    .withMessage('地区不能为空'),
  validateRequest
];

export const leadValidation = [
  body('customerName')
    .trim()
    .notEmpty()
    .withMessage('客户名称不能为空')
    .isLength({ max: 100 })
    .withMessage('客户名称不能超过100个字符'),
  body('companyName')
    .trim()
    .notEmpty()
    .withMessage('公司名称不能为空')
    .isLength({ max: 200 })
    .withMessage('公司名称不能超过200个字符'),
  body('contactPerson')
    .trim()
    .notEmpty()
    .withMessage('联系人不能为空')
    .isLength({ max: 100 })
    .withMessage('联系人不能超过100个字符'),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('电话不能为空')
    .isMobilePhone('zh-CN')
    .withMessage('电话格式不正确'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('邮箱不能为空')
    .isEmail()
    .withMessage('邮箱格式不正确'),
  body('estimatedValue')
    .notEmpty()
    .withMessage('预估价值不能为空')
    .isNumeric()
    .withMessage('预估价值必须是数字')
    .isFloat({ min: 0 })
    .withMessage('预估价值必须大于等于0'),
  body('probability')
    .notEmpty()
    .withMessage('成交概率不能为空')
    .isInt({ min: 0, max: 100 })
    .withMessage('成交概率必须在0-100之间'),
  body('stage')
    .optional()
    .isIn(['NEW', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST'])
    .withMessage('阶段必须是 NEW、QUALIFIED、PROPOSAL、NEGOTIATION、WON 或 LOST'),
  body('priority')
    .optional()
    .isIn(['LOW', 'MEDIUM', 'HIGH', 'URGENT'])
    .withMessage('优先级必须是 LOW、MEDIUM、HIGH 或 URGENT'),
  validateRequest
];

export const followUpValidation = [
  body('leadId')
    .notEmpty()
    .withMessage('商机ID不能为空')
    .isUUID()
    .withMessage('商机ID格式不正确'),
  body('followUpDate')
    .notEmpty()
    .withMessage('跟进日期不能为空')
    .isISO8601()
    .withMessage('跟进日期格式不正确'),
  body('followUpType')
    .notEmpty()
    .withMessage('跟进类型不能为空')
    .isIn(['CALL', 'EMAIL', 'MEETING', 'VISIT', 'OTHER'])
    .withMessage('跟进类型必须是 CALL、EMAIL、MEETING、VISIT 或 OTHER'),
  body('notes')
    .trim()
    .notEmpty()
    .withMessage('跟进记录不能为空'),
  validateRequest
];

export const idValidation = [
  param('id')
    .notEmpty()
    .withMessage('ID不能为空')
    .isUUID()
    .withMessage('ID格式不正确'),
  validateRequest
];