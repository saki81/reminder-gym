import { Routes, Route, Navigate } from "react-router-dom";

// Guards
import { ProtectedRoute } from "./ProtectedRoute";
import { RoleRoute } from "./RoleRoute";
import { GymRoute } from "./GymRoute";

// Layouts
import  Layout  from "../layout/Layout";
import  AuthLayout  from "../layout/AuthLayout";
import  AdminLayout  from "../layout/AdminLayout";

// Auth pages
import { LoginPage } from "../pages/auth/LoginPage";
import { RegisterPage } from "../pages/auth/RegisterPage";
import { ForgotPasswordPage } from "../pages/auth/ForgotPasswordPage";
import { VerifyOtpPage } from "../pages/auth/OtpVeriffyPage";
import { ResetPasswordPage } from "../pages/auth/ResetPasswordPage";
import { AcceptInvitationPage } from "../pages/auth/AcceptInvitationPage";
import { NoAccessPage } from "@/pages/NoAccessPage";

// Gym pages
import { CreateGymPage } from "../pages/gym/CreateGymPage";
import { GymPage } from "../pages/gym/GymPage";
import { GymSettingsPage } from "../pages/gym/GymSettingsPage";
import { StaffPage } from "../pages/staff/StaffPage";
import { ProfilePage } from "../pages/profile/ProfilePage";

// App pages
import { DashboardPage } from "../pages/dashboard/DashboardPage";
import { EquipmentPage } from "../pages/equipment/EquipmentPage";
import { EquipmentDetailPage } from "../pages/equipment/EquipmentDetailPage";
import { MaintenancePage } from "../pages/maintenance/MaintenancePage";
import { CategoryPage } from "../pages/category/CategoryPage";
 
// Admin pages
import { AdminPage } from "../pages/admin/AdminPage";
import { AdminGymsPage } from "../pages/admin/AdminGymsPage";
import { AdminUsersPage } from "../pages/admin/AdminUsersPage";

// Not found and Unauthorized pages
import { NotFoundPage } from "../pages/NotFoundPage";
import { UnauthorizedPage } from "../pages/UnauthorizedPage";




export function AppRouter() {
   return( 
    <Routes>

      {/* Route redirect */}
      <Route path="/" element={<Navigate to="/gym" replace />}/>

      {/* Public auth routes */}
      <Route
        path="/register"
        element={
           <AuthLayout title= "Create account" subtitle="Start managing your gym today"> 
             <RegisterPage />
           </AuthLayout>
          }
        />
       <Route 
         path="/login"
         element={
             <AuthLayout title="Welcome back" subtitle="Sign in to Reminder Gym">
                <LoginPage />
             </AuthLayout>
          }
         />
        <Route 
          path="/forgot-password"
          element={
            <AuthLayout title="Forgot password?" subtitle="We'll send a reset code to your email">
                <ForgotPasswordPage />
            </AuthLayout>
          }
         />
      
     
         <Route
          path="/verify-otp"
          element={
           <AuthLayout title="Verify your email" subtitle="Enter the 6-digit code we sent you">
                <VerifyOtpPage />
           </AuthLayout>
         }
        />
     

 
        <Route 
          path="/reset-password"
          element={
             <AuthLayout title="Set new password" subtitle="Must be at least 8 characters">
                <ResetPasswordPage />
             </AuthLayout>
          }
         />


         <Route
           path="/accept-invite" 
           element={
             <AuthLayout title="Staff invitation" subtitle="Join a gym team on Reminder Gym">
                <AcceptInvitationPage />
             </AuthLayout>
          }
         />


         <Route 
           path="/no-access"
           element={
             <AuthLayout title="No gym access" subtitle="Your access has been deactivated">
                <NoAccessPage />
             </AuthLayout>
           }
          />
        
        {/* Protected authenticated users only*/}
        <Route element={<ProtectedRoute />}>
 
          {/* Gym creation auth but no gym yet*/}
          <Route path="/gym/create" element={<CreateGymPage />}/>

          <Route
             path="/gym"
             element={<Layout><GymPage /></Layout>}
           />

          <Route path="/profile" element={<Layout><ProfilePage /></Layout>} />

          {/* Admin routes per ADMIN ONLY */}
            <Route element={<RoleRoute allowedRoles={["ADMIN"]} />}>
               <Route path="/admin" element={<AdminLayout><AdminPage /></AdminLayout>} />
               <Route path="/admin/gyms" element={<AdminLayout><AdminGymsPage /></AdminLayout>} />
               <Route path="/admin/gyms/:gymId" element={<AdminLayout><AdminGymsPage /></AdminLayout>}/>
               <Route path="/admin/users" element={<AdminLayout><AdminUsersPage /></AdminLayout>} />
               <Route path="/admin/users/:userId" element={<AdminLayout><AdminUsersPage /></AdminLayout>}/>
            </Route>
       

          {/* Gym scoped routes requires gymId or Admin */}
          <Route element={<GymRoute />}>
            
            {/* App pages vith standard layout */}
            <Route
              path="/dashboard"
              element={<Layout><DashboardPage /></Layout>}
             />
            <Route
              path="/equipment"
              element={<Layout><EquipmentPage /></Layout>}
             />
            <Route
              path="/equipment/:id"
              element={<Layout><EquipmentDetailPage /></Layout>}
             />
            <Route
              path="/maintenance"
              element={<Layout><MaintenancePage /></Layout>}
             />
            <Route
              path="/categories"
              element={<Layout><CategoryPage /></Layout>}
             />
            
             {/* Staff — OWNER + ADMIN */}
            <Route element={<RoleRoute allowedRoles={["OWNER", "ADMIN"]} />}>
              <Route 
                 path="/staff" 
                 element={<Layout><StaffPage /></Layout>} 
             />

             </Route>
          
            {/* Gym settings — OWNER + ADMIN */}
            <Route element={<RoleRoute allowedRoles={["OWNER", "ADMIN"]} />}> 
             <Route
               path="/gym/settings"
               element={<Layout><GymSettingsPage /></Layout>}
             />
            
            </Route> 
          </Route>
        </Route>

         <Route path="/unauthorized" element={<UnauthorizedPage />} />
         <Route path="*" element={<NotFoundPage />} />

      
    </Routes>
   )
} 