

let allEmployees = [];

document.addEventListener("DOMContentLoaded", () => {
  const employeesTableBody = document.getElementById("employeesTableBody");
  const employeesSummary = document.getElementById("employeesSummary");
  const employeeSearch = document.getElementById("employeeSearch");
  const employeeDepartmentFilter = document.getElementById("employeeDepartmentFilter");
  const employeeRoleFilter = document.getElementById("employeeRoleFilter");
  const employeeGenderFilter = document.getElementById("employeeGenderFilter");
  const resetEmployeeFilters = document.getElementById("resetEmployeeFilters");

  function getInitials(firstName = "", lastName = "") {
    const first = firstName.charAt(0).toUpperCase();
    const last = lastName.charAt(0).toUpperCase();
    return `${last}${first}`;
  }

  function getGenderBadge(gender) {
    if (gender === "Male") {
      return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300";
    }

    if (gender === "Female") {
      return "bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300";
    }

    return "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300";
  }

  function populateFilters(employees) {
    const departments = [...new Set(employees.map(employee => employee.department_name).filter(Boolean))].sort();
    const roles = [...new Set(employees.map(employee => employee.role_name).filter(Boolean))].sort();

    employeeDepartmentFilter.innerHTML = `<option value="">All Departments</option>`;
    employeeRoleFilter.innerHTML = `<option value="">All Roles</option>`;

    departments.forEach(department => {
      employeeDepartmentFilter.innerHTML += `<option value="${department}">${department}</option>`;
    });

    roles.forEach(role => {
      employeeRoleFilter.innerHTML += `<option value="${role}">${role}</option>`;
    });
  }

  function renderEmployees(employees) {
    if (!employees.length) {
      employeesTableBody.innerHTML = `
        <tr>
          <td colspan="5" class="px-6 py-10 text-center text-sm text-slate-500">
            No employee records found.
          </td>
        </tr>
      `;
      employeesSummary.innerHTML = `Showing <span class="font-semibold">0</span> employees`;
      return;
    }

    employeesTableBody.innerHTML = employees.map(employee => {
      const photoHtml = employee.photo
        ? `<img src="${employee.photo}" alt="${employee.first_name} ${employee.last_name}" class="size-10 rounded-full bg-slate-100 object-cover" />`
        : `<div class="size-10 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">${getInitials(employee.first_name, employee.last_name)}</div>`;

      return `
        <tr class="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
          <td class="px-6 py-4">
            <div class="flex items-center gap-3">
              ${photoHtml}
              <div>
                <p class="font-bold text-slate-900 dark:text-slate-100">
                  ${employee.last_name}, ${employee.first_name}${employee.middle_initial ? ` ${employee.middle_initial}.` : ""}
                </p>
                <p class="text-xs text-slate-500">ID: ${employee.employee_number}</p>
              </div>
            </div>
          </td>

          <td class="px-6 py-4">
            <div class="text-sm">
              <p class="font-semibold text-slate-700 dark:text-slate-200">${employee.department_name ?? "-"}</p>
              <p class="text-xs text-slate-500">${employee.position ?? "-"}</p>
              <p class="text-xs text-slate-400 mt-1">${employee.role_name ?? "-"}</p>
            </div>
          </td>

          <td class="px-6 py-4">
            <div class="text-sm">
              <p class="text-slate-700 dark:text-slate-200 flex items-center gap-1">
                <span class="material-symbols-outlined text-sm">phone</span>
                ${employee.phone ?? "-"}
              </p>
              <p class="text-xs text-slate-500">${employee.email ?? "-"}</p>
            </div>
          </td>

          <td class="px-6 py-4">
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getGenderBadge(employee.gender)}">
              ${employee.gender}
            </span>
          </td>

          <td class="px-6 py-4 text-right">
            <div class="flex justify-end gap-2">
              <button class="p-2 text-slate-400 hover:text-primary transition-colors" title="View">
                <span class="material-symbols-outlined">visibility</span>
              </button>
              <button class="p-2 text-slate-400 hover:text-blue-500 transition-colors" title="Edit">
                <span class="material-symbols-outlined">edit</span>
              </button>
              <button class="p-2 text-slate-400 hover:text-red-500 transition-colors" title="Delete">
                <span class="material-symbols-outlined">delete</span>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join("");

    employeesSummary.innerHTML = `Showing <span class="font-semibold">${employees.length}</span> employee${employees.length > 1 ? "s" : ""}`;
  }

  function applyFilters() {
    const searchValue = employeeSearch.value.trim().toLowerCase();
    const selectedDepartment = employeeDepartmentFilter.value;
    const selectedRole = employeeRoleFilter.value;
    const selectedGender = employeeGenderFilter.value;

    const filtered = allEmployees.filter(employee => {
      const fullName = `${employee.last_name} ${employee.first_name} ${employee.middle_initial ?? ""}`.toLowerCase();
      const employeeNumber = (employee.employee_number ?? "").toLowerCase();

      const matchesSearch =
        fullName.includes(searchValue) ||
        employeeNumber.includes(searchValue);

      const matchesDepartment = !selectedDepartment || employee.department_name === selectedDepartment;
      const matchesRole = !selectedRole || employee.role_name === selectedRole;
      const matchesGender = !selectedGender || employee.gender === selectedGender;

      return matchesSearch && matchesDepartment && matchesRole && matchesGender;
    });

    renderEmployees(filtered);
  }

  async function loadEmployees() {
    try {
      const response = await fetch(`${API_BASE_URL}/employees/`);

      if (!response.ok) {
        throw new Error(`Failed to fetch employees: ${response.status}`);
      }

      allEmployees = await response.json();
      populateFilters(allEmployees);
      renderEmployees(allEmployees);
    } catch (error) {
      console.error("Employees error:", error);
      employeesTableBody.innerHTML = `
        <tr>
          <td colspan="5" class="px-6 py-10 text-center text-sm text-red-500">
            Failed to load employees.
          </td>
        </tr>
      `;
      employeesSummary.innerHTML = `Showing <span class="font-semibold">0</span> employees`;
    }
  }

  employeeSearch.addEventListener("input", applyFilters);
  employeeDepartmentFilter.addEventListener("change", applyFilters);
  employeeRoleFilter.addEventListener("change", applyFilters);
  employeeGenderFilter.addEventListener("change", applyFilters);

  resetEmployeeFilters.addEventListener("click", () => {
    employeeSearch.value = "";
    employeeDepartmentFilter.value = "";
    employeeRoleFilter.value = "";
    employeeGenderFilter.value = "";
    renderEmployees(allEmployees);
  });

  loadEmployees();
});