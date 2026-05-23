import { UserRole } from '../../user/schema/user.schema';
import { Permission } from '../constants/permissions';

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  [UserRole.SUPERADMIN]: Object.values(Permission),

  [UserRole.ADMIN]: [
    // User Management
    Permission.USER_READ,
    Permission.USER_CREATE,
    Permission.USER_UPDATE,
    Permission.USER_DELETE,

    // Unit Management
    Permission.UNIT_READ,
    Permission.UNIT_CREATE,
    Permission.UNIT_UPDATE,
    Permission.UNIT_DELETE,

    // Space Management
    Permission.SPACE_READ,
    Permission.SPACE_CREATE,
    Permission.SPACE_UPDATE,
    Permission.SPACE_DELETE,

    // Catalog Management
    Permission.CATALOG_READ,
    Permission.CATALOG_CREATE,
    Permission.CATALOG_UPDATE,
    Permission.CATALOG_DELETE,

    // Order Management
    Permission.ORDER_READ,
    Permission.ORDER_READ_ALL,
    Permission.ORDER_UPDATE,
    Permission.ORDER_UPDATE_STATUS,
    Permission.ORDER_DELETE,

    // Review Management
    Permission.REVIEW_READ,
    Permission.REVIEW_DELETE,

    // Portfolio Management
    Permission.PORTFOLIO_CREATE,
    Permission.PORTFOLIO_UPDATE,
    Permission.PORTFOLIO_DELETE,

    // Design Request Management
    Permission.DESIGN_REQUEST_READ_ALL,
    Permission.DESIGN_REQUEST_READ_ONE,
    Permission.DESIGN_REQUEST_UPDATE_STATUS,
    Permission.DESIGN_REQUEST_DELETE,

    // Complaint Management
    Permission.COMPLAINT_READ_ALL,
    Permission.COMPLAINT_READ_ONE,
    Permission.COMPLAINT_UPDATE_STATUS,
    Permission.COMPLAINT_DELETE,

    // Service Management
    Permission.SERVICE_CREATE,
    Permission.SERVICE_UPDATE,
    Permission.SERVICE_DELETE,

    // Reservation Management
    Permission.RESERVATION_CREATE,
    Permission.RESERVATION_READ_OWN,
    Permission.RESERVATION_READ_ALL,
    Permission.RESERVATION_READ_ONE,
    Permission.RESERVATION_UPDATE_STATUS,
    Permission.RESERVATION_DELETE,

    // General Access
    Permission.WISHLIST_READ,
    Permission.WISHLIST_UPDATE,
    Permission.CART_READ,
    Permission.CART_UPDATE,

    // Tip Management
    Permission.TIP_CREATE,
    Permission.TIP_UPDATE,
    Permission.TIP_DELETE,

    // Video Management
    Permission.VIDEO_CREATE,
    Permission.VIDEO_UPDATE,
    Permission.VIDEO_DELETE,

    // Banner Management
    Permission.BANNER_CREATE,
    Permission.BANNER_UPDATE,
    Permission.BANNER_DELETE,

    // Contact Management
    Permission.CONTACT_READ,
    Permission.CONTACT_UPDATE,
    Permission.CONTACT_DELETE,
  ],

  [UserRole.EMPLOYEE]: [
    Permission.CATALOG_READ,
    Permission.CATALOG_CREATE,
    Permission.CATALOG_UPDATE,

    Permission.ORDER_READ,
    Permission.ORDER_READ_ALL,
    Permission.ORDER_UPDATE,
    Permission.ORDER_UPDATE_STATUS,

    Permission.UNIT_READ,
    Permission.SPACE_READ,

    Permission.DESIGN_REQUEST_READ_ALL,
    Permission.DESIGN_REQUEST_READ_ONE,
    Permission.DESIGN_REQUEST_UPDATE_STATUS,

    Permission.COMPLAINT_READ_ALL,
    Permission.COMPLAINT_READ_ONE,
    Permission.COMPLAINT_UPDATE_STATUS,

    // Tip Management
    Permission.TIP_CREATE,
    Permission.TIP_UPDATE,
    Permission.TIP_DELETE,

    // Video Management
    Permission.VIDEO_CREATE,
    Permission.VIDEO_UPDATE,
    Permission.VIDEO_DELETE,

    // Banner Management
    Permission.BANNER_CREATE,
    Permission.BANNER_UPDATE,
    Permission.BANNER_DELETE,
  ],

  [UserRole.MARKETER]: [
    Permission.PORTFOLIO_CREATE,
    Permission.PORTFOLIO_UPDATE,
    Permission.REVIEW_READ,
    Permission.CATALOG_READ,

    // Marketing content
    Permission.TIP_CREATE,
    Permission.TIP_UPDATE,
    Permission.TIP_DELETE,
    Permission.VIDEO_CREATE,
    Permission.VIDEO_UPDATE,
    Permission.VIDEO_DELETE,
    Permission.BANNER_CREATE,
    Permission.BANNER_UPDATE,
    Permission.BANNER_DELETE,
  ],

  [UserRole.USER]: [],
};

export function getPermissionsForRole(role: UserRole): Permission[] {
  return ROLE_PERMISSIONS[role] || [];
}
