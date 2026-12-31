export type Role = "ADMIN" | "OWNER" | "STAFF";
 
export type User = {
  id: string;
  email: string;
  name?: string;
  role: Role;
  activeGymId?: string | null;
  emailVerified: boolean;
};
 
// ── API input 
 
export type Login = {
  email: string;
  password: string;
};
 
export type Register = {
  name: string;
  email: string;
  password: string;
};
 
export type ForgotPassword = {
  email: string;
};

 
export type ResetPassword = {
  token: string;
  password: string;
};
 
// API response error shape from backend Zod validation 
 
export type ApiError = {
  message: string;
  errors?: Record<string, string[]>; // field-level errors from Zod
};

// Gym
export type Gym = {
  id: string;
  gymName: string; 
  city?: string;
  isActive: boolean;
  createdAt: string;
};

export type CreateGym = {
  gymName: string;
  city?:   string;
};
 
export type UpdateGym = Partial<CreateGym>;


// Equipment
export type Equipment = {
  id: string;
  name: string;
  brand: string | null;
  model: string | null;
  inventoryNumber: string | null;
  serialNumber: string | null;
  serviceIntervalDays: number | null;
  categoryId: string;
  userId: string;
  gymId: string;
  createdAt: string;
  updatedAt: string;
  category: { id: string; name: string };
  user?: { id: string; name: string | null; email: string };
  _count?: { maintenances: number };
}
 

export type EquipmentPayload = {
  name: string;
  categoryId: string;
  brand?: string;
  model?: string;
  inventoryNumber?: string;
  serialNumber?: string;
  serviceIntervalDays?: number | null; // null = without regular servicing
}

export type EquipmentPagination = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
// without parameters, backend returns the entire list
export type GetEquipmentsParams = {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
}
 
export type GetEquipmentsResponse = {
  equipments: Equipment[];
  pagination: EquipmentPagination;
}
 
export type EquipmentActionResponse = {
  message: string;
  equipment: Equipment;
}
 

// Category

export type Category = {
  id: string;
  name: string;
  gymId?: string;
  createdAt: string;
};
 
export type CreateCategory = {
  name: string;
  gymId?: string;
};

//  Maintenance 
 
export type MaintenanceStatus = "COMPLETED" | "SCHEDULED";
 
export type Maintenance = {
  id: string;
  title: string;
  description?: string;
  cost?: number;
  status: MaintenanceStatus;
  performedAt: string;
  nextDueDate?: string;
  equipmentId: string;
  equipment?: Equipment;
  gymId: string;
  userId: string;
  createdAt: string;
};
 
export type CreateMaintenance = {
  title: string;
  description?: string;
  cost?: number;
  status: MaintenanceStatus;
  performedAt: string;
  nextDueDate?: string;
  equipmentId: string;
  gymId: string;
};
 
export type UpdateMaintenance = Partial<CreateMaintenance>;

 
// Admin users
export interface AdminUserGymInfo {
  id: string;
  gymName: string;
  city: string | null;
}

export interface AdminUserGymAccess extends AdminUserGymInfo {
  role: Role;                   // "ADMIN" | "OWNER" | "STAFF"
}

export type AdminUser = {
  id: string;
  email: string;
  name: string | null;
  isActive: boolean;
  emailVerified: boolean;
  activeGymId: string | null;
  createdAt: string;
  updatedAt: string;
  gyms: AdminUserGymAccess[]; 
  isPlatformAdmin: boolean; 
}

export type AdminUserBasic = {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type UserActionResponse = {
  message: string;
  user: AdminUser;
}

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export type GetUsersParams = {
  page?: number;
  limit?: number;
  search?: string;
  status?: "active" | "inactive" | string;
  role?: "OWNER" | "STAFF" | string;
  gymId?: string;
  eligibleOwners?: boolean;
}

export type GetUsersResponse = {
  users: AdminUser[];
  pagination: PaginationMeta;
}

export type AdminUserAdminEntryRaw = {
  id: string;
  role: Role;
  gymId: string | null;
  gym?: AdminUserGymInfo | null;
}
 
export type AdminUserRaw = {
  id: string;
  email: string;
  name: string | null;
  isActive: boolean;
  emailVerified: boolean;
  activeGymId: string | null;
  createdAt: string;
  updatedAt: string;
  admins: AdminUserAdminEntryRaw[];
}
 
export type GetUsersResponseRaw = {
  users: AdminUserRaw[];
  pagination: PaginationMeta;
}

export type AdminUserDetail = AdminUser & {
  emailVerifiedAt: string | null;
}

export type AdminUserGymInfoDetail = AdminUserGymInfo & {
  createdAt: string;
}

export type AdminUserEntryDetailRaw = {
  id: string;
  role: Role;
  gymId: string | null;
  gym?: AdminUserGymInfoDetail | null;
}

export type AdminUserDetailRaw = {
  id: string;
  email: string;
  name: string | null;
  isActive: boolean;
  emailVerified: boolean;
  emailVerifiedAt: string | null;
  activeGymId: string | null;
  createdAt: string;
  updatedAt: string;
  admins: AdminUserEntryDetailRaw[];
}

// ADMIN gyms
export type AdminGymOwnerInfo = {
  id: string;
  name: string;
  email: string;
}

export type AdminGymCounts = {
  admins: number;
  equipments: number;
  categories: number;
  maintenances: number;
}

export type AdminGymStaffCount = {
  total: number;
  active: number;
}

export type AdminGym = {
  id: string;
  gymName: string;
  city: string | null;
  isActive: boolean;
  createdAt: string;
  owner: AdminGymOwnerInfo | null;
  counts: AdminGymCounts;
}

export type AdminGymDetail = {
  id: string;
  gymName: string;
  city: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  owner: (AdminGymOwnerInfo & { userId: string }) | null;
  counts: AdminGymCounts;
  staff: AdminGymStaffCount;
}

export type AdminGymBasic = {
  id: string;
  gymName: string;
  city: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type GymActionResponse = {
  message: string;
  gym: AdminGymBasic;
}

export type GetGymsParams = {
  page?: number;
  limit?: number;
  search?: string;
  city?: string;
  status?: "active" | "inactive" | string;
}

export type GetGymsResponse = {
  gyms: AdminGym[];
  pagination: PaginationMeta;
}

export type CreateGymPayload = {
  gymName: string;
  city?: string;
  ownerId: string;
}

export type UpdateGymPayload = {
  gymName: string;
  city?: string;
}

export type AdminGymAdminEntryRaw = {
  user: AdminGymOwnerInfo;
}

export type AdminGymRaw = {
  id: string;
  gymName: string;
  city: string | null;
  isActive: boolean;
  createdAt: string;
  admins: AdminGymAdminEntryRaw[];
  _count: AdminGymCounts;
}

export type GetGymsResponseRaw = {
  gyms: AdminGymRaw[];
  pagination: PaginationMeta;
}

export type AdminGymDetailAdminEntryRaw = {
  userId: string;
  user: AdminGymOwnerInfo;
}

export type AdminGymDetailRaw = {
  id: string;
  gymName: string;
  city: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  admins: AdminGymDetailAdminEntryRaw[];
  _count: AdminGymCounts;
  staff: AdminGymStaffCount;
}

export type GetGymByIdResponseRaw = {
  gym: AdminGymDetailRaw;
}

export type CreateGymResponse = {
  message: string;
  gym: AdminGymBasic;
}

export type UpdateGymResponseRaw = {
  id: string;
  message: string;
  gym: Omit<AdminGymRaw, "admins">
}

export type DeleteGymResponse = {
  message: string;
  gymId: string;
}

// ADMIN dashboard
export type AdminDashboard = {
  users: {
    total: number;
    active: number;
    inactive: number;
  };
  gyms: {
    total: number;
    active: number;
    inactive: number;
  };
}

export type GetDashboardResponse = {
  dashboard: AdminDashboard;
}

// PROFILE
export type UpdateProfile = {
  name: string;
};

export type ChangePassword = {
  currentPassword: string;
  newPassword: string;
};

// STAFF
export type StaffGym = {
  id: string;
  gymName: string;
  city: string | null;
};

export type StaffMembership = {
  adminId: string;
  gymId: string;
  gymName: string;
  city: string | null;
  isActive: boolean;
  gymActive: boolean;
};

export type StaffMember = {
  userId: string;
  name: string | null;
  email: string;
  accountActive: boolean;
  memberships: StaffMembership[];
};

export type OwnedGym = {
  id: string;
  gymName: string;
  city: string | null;
  isActive: boolean;
};

export type GetStaffResponse = {
  staff: StaffMember[];
  gyms: OwnedGym[];
};

export type InvitationStatus = "PENDING" | "ACCEPTED" | "REVOKED";

export type StaffInvitation = {
  id: string;
  email: string;
  status: InvitationStatus;
  createdAt: string;
  expiresAt: string;
  expired: boolean;
  gyms: StaffGym[];
};

export type GetInvitationsResponse = {
  invitations: StaffInvitation[];
};
 
export type InviteStaff = {
  email: string;
  gymIds: string[];
};
 
export type UpdateStaffGyms = {
  gymIds: string[];
};

export type StaffStatusPayload = {
  gymIds?: string[];
};
 
export type InvitationPreview = {
  email: string;
  invitedBy: string;
  expiresAt: string;
  accountExists: boolean;
  gyms: StaffGym[];
};
 
export type InvitationPreviewResponse = {
  invitation: InvitationPreview;
};
 
export type AcceptInvitation = {
  token: string;
  name: string;
  password: string;
};
 