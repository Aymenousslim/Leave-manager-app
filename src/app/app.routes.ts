import { Routes } from '@angular/router';
import { EmployeeList } from './components/employee-list/employee-list';
import { EmployeeForm } from './components/employee-form/employee-form';
import { LeaveList } from './components/leave-list/leave-list';
import { LeaveForm } from './components/leave-form/leave-form';
import { BalanceForm } from './components/balance-form/balance-form';
import { BalanceList } from './components/balance-list/balance-list';

export const routes: Routes = [
    {path: 'employees', component: EmployeeList},
    {path: 'employees/new', component: EmployeeForm},
    {path: 'employees/:id/edit', component: EmployeeForm},
    {path: 'employees/:id/balance', component: BalanceList},
    {path: 'employees/:id/balance/new', component: BalanceForm},
    {path: 'leave', component:LeaveList},
    {path:'leave/new', component: LeaveForm },
    {path: '',redirectTo: 'employees', pathMatch: 'full'},
];