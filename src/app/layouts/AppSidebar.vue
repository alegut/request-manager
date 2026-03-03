<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <aside class="w-64 border-r p-4 space-y-4">
    <div>
      <h3>Users</h3>
      <ul>
        <li><RouterLink to="/users/search">Search</RouterLink></li>
        <li><RouterLink to="/users/list">List</RouterLink></li>
        <li><RouterLink to="/users/infinite">Infinite Scroll Table</RouterLink></li>
        <li><RouterLink to="/users/pagination">Paginated Table</RouterLink></li>
      </ul>
    </div>

    <div>
      <h3>Data</h3>
      <ul>
        <li><RouterLink to="/datatable">Data Table</RouterLink></li>
        <li><RouterLink to="/reports">Reports</RouterLink></li>
      </ul>
    </div>

    <div>
      <h3>Forms</h3>
      <ul>
        <li><RouterLink to="/editor">Autosave</RouterLink></li>
        <li><RouterLink to="/cart">Cart</RouterLink></li>
      </ul>
    </div>

    <div>
      <h3>Realtime</h3>
      <ul>
        <li><RouterLink to="/dashboard">Dashboard</RouterLink></li>
      </ul>
    </div>

    <div>
      <h3>Platform</h3>
      <ul>
        <li><RouterLink to="/wizard">Wizard</RouterLink></li>
        <li><RouterLink to="/feature-flags">Feature Flags</RouterLink></li>
      </ul>
    </div>
  </aside>
</template>
