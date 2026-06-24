<script>
import { menuItems } from "./menu";

/**
 * Sidebar component
 */
export default {
  data() {
    return {
      menuItems: menuItems,
    };
  },
  props: {
    type: {
      type: String,
      required: true,
    },
    width: {
      type: String,
      required: true,
    },
    showAdmin: Boolean,
    showSuperAdmin: Boolean,
    showSuperSales: Boolean,
    isCondensed: Boolean // Add this prop
  },
  components: {
  },
  computed: {
    showSmallLogo() {
      // Show small logo if condensed OR on small screens (less than 992px)
      return this.isCondensed || window.innerWidth < 992;
    }
  },
  methods: {
    /**
     * Toggle menu
     */
    toggleMenu() {
      this.$parent.toggleMenu();
    },
    /**
     * Returns true or false if given menu item has child or not
     * @param item menuItem
     */
    hasItems(item) {
      return item.subItems !== undefined ? item.subItems.length > 0 : false;
    },
    /**
     * remove active and mm-active class
     */
    _removeAllClass(className) {
      const els = document.getElementsByClassName(className);
      while (els[0]) {
        els[0].classList.remove(className);
      }
    },
    _activateMenuDropdown() {
      this._removeAllClass("mm-active");
      this._removeAllClass("mm-show");

      var links = document.getElementsByClassName("side-nav-link-ref");
      var matchingMenuItem = null;
      const paths = [];

      for (var i = 0; i < links.length; i++) {
        paths.push(links[i]["pathname"]);
      }
      var itemIndex = paths.indexOf(window.location.pathname);
      if (itemIndex === -1) {
        const strIndex = window.location.pathname.lastIndexOf("/");
        const item = window.location.pathname.substr(0, strIndex).toString();
        matchingMenuItem = links[paths.indexOf(item)];
      } else {
        matchingMenuItem = links[itemIndex];
      }

      if (matchingMenuItem) {
        matchingMenuItem.classList.add("active");
        var parent = matchingMenuItem.parentElement;

        /**
         * TODO: This is hard coded way of expading/activating parent menu dropdown and working till level 3.
         * We should come up with non hard coded approach
         */
        if (parent) {
          parent.classList.add("mm-active");
          const parent2 = parent.parentElement.closest("ul");
          if (parent2 && parent2.id !== "side-menu") {
            parent2.classList.add("mm-show");

            const parent3 = parent2.parentElement;
            if (parent3) {
              parent3.classList.add("mm-active");
              var childAnchor = parent3.querySelector(".has-arrow");
              var childDropdown = parent3.querySelector(".has-dropdown");
              if (childAnchor) childAnchor.classList.add("mm-active");
              if (childDropdown) childDropdown.classList.add("mm-active");

              const parent4 = parent3.parentElement;
              if (parent4 && parent4.id !== "side-menu") {
                parent4.classList.add("mm-show");
                const parent5 = parent4.parentElement;
                if (parent5 && parent5.id !== "side-menu") {
                  parent5.classList.add("mm-active");
                  const childanchor = parent5.querySelector(".is-parent");
                  if (childanchor && parent5.id !== "side-menu") {
                    childanchor.classList.add("mm-active");
                  }
                }
              }
            }
          }
        }
      }
    },
    onRoutechange() {
      setTimeout(() => {
        if (document.getElementsByClassName("mm-active").length > 0) {
          const currentPosition = document.getElementsByClassName(
            "mm-active"
          )[0].offsetTop;
          if (currentPosition > 500)
            this.$refs.currentMenu.SimpleBar.getScrollElement().scrollTop =
              currentPosition + 300;
        }
      }, 300);
    },
  },
};
</script>

<template>
  <!-- ========== Left Sidebar Start ========== -->
  <div class="vertical-menu">
    <!-- LOGO -->
    <div class="navbar-brand-box">
      <div class="brand-content">
        <router-link to="/" class="logo-brand">
          <div class="logo-container">
            <img v-if="showSmallLogo" src="@/assets/images/logo-groupe-emc-alone.svg" alt="EMC" height="24" />
            <img v-else src="@/assets/images/logo-groupe-emc-inline.svg" alt="GROUPE EMC" height="24" />
          </div>
        </router-link>
        
        <button
          type="button"
          @click="toggleMenu"
          class="menu-toggle-btn"
        >
          <i class="mdi mdi-menu"></i>
        </button>
      </div>
    </div>

    <div id="sidebar-menu">
        <!-- Left Menu Start -->
        <ul class="metismenu list-unstyled" id="side-menu">
          <!-- MENU Title -->
          <li class="menu-title">
            MENU
          </li>
          <template v-for="item in menuItems">
            <li class="menu-title" v-if="item.isTitle" :key="item.id">
              {{ $t(item.label) }}
            </li>
            <li v-if="!item.isTitle && !item.isLayout && 
            (!item.adminOnly || item.adminOnly && (showAdmin || showSuperAdmin)) &&
            (!item.salesRestricted || (showAdmin || showSuperSales))"
            :key="item.id">
              <a
                v-if="hasItems(item)"
                href="javascript:void(0);"
                class="is-parent"
                :class="{
                  'has-arrow': !item.badge,
                  'has-dropdown': item.badge,
                }"
              >
                <i :class="`${item.icon}`" v-if="item.icon"></i>

                <span
                  :class="`badge rounded-pill bg-${item.badge.variant} float-end`"
                  v-if="item.badge"
                  >{{ $t(item.badge.text) }}</span
                >
                <span>{{ $t(item.label) }}</span>
              </a>

              <router-link
                :to="item.link"
                v-if="!hasItems(item)"
                class="side-nav-link-ref"
              >
                <i :class="`${item.icon}`" v-if="item.icon"></i>
                <span>{{ $t(item.label) }}</span>
                <span
                  :class="`badge rounded-pill bg-${item.badge.variant} float-end`"
                  v-if="item.badge"
                  >{{ $t(item.badge.text) }}</span
                >
              </router-link>

              <ul v-if="hasItems(item)" class="sub-menu" aria-expanded="false">
                <li v-for="(subitem, index) of item.subItems" :key="index">
                  <router-link
                    :to="subitem.link"
                    v-if="!hasItems(subitem)"
                    class="side-nav-link-ref"
                    >{{ $t(subitem.label) }}</router-link
                  >
                  <a
                    v-if="hasItems(subitem)"
                    class="side-nav-link-a-ref has-arrow"
                    href="javascript:void(0);"
                    >{{ $t(subitem.label) }}</a
                  >
                  <ul
                    v-if="hasItems(subitem)"
                    class="sub-menu mm-collapse"
                    aria-expanded="false"
                  >
                    <li
                      v-for="(subSubitem, index) of subitem.subItems"
                      :key="index"
                    >
                      <router-link
                        :to="subSubitem.link"
                        class="side-nav-link-ref"
                        >{{ $t(subSubitem.label) }}</router-link
                      >
                    </li>
                  </ul>
                </li>
              </ul>
            </li>
          </template>
        </ul>
      </div>
  </div>
  <!-- Left Sidebar End -->
</template>

<style lang="scss" scoped>
  // EMX Groupe Sidebar - Style exact selon les images de référence
  
  .navbar-brand-box {
    padding: 1rem;
    
    .brand-content {
      display: flex;
      align-items: center;
      justify-content: space-between;
      
    }
    
    .logo-brand {
      text-decoration: none;
      
      .logo-container {
        display: flex;
        align-items: center;
        
        .logo-small {
          display: block; // Show by default for small screens
        }
        
        .logo-large {
          display: none; // Hide by default for small screens
        }
      }
    }

    // Responsive logic for logo switching
    @media (min-width: 992px) { // For larger screens, matching JS breakpoint
      .logo-brand {
        .logo-container {
          .logo-small {
            display: none; // Hide small logo by default on large screens
          }
          
          .logo-large {
            display: block; // Show large logo by default on large screens
          }
        }
      }
    }

    
    
    .menu-toggle-btn {
      background: none;
      border: none;
      padding: 0.5rem;
      color: #495057;
      font-size: 1.25rem;
      cursor: pointer;
      border-radius: 0.25rem;
      transition: all 0.2s ease;
      
      &:hover {
        background-color: #f8f9fa;
        color: #4A6CF7;
      }
      
      i {
        display: block;
      }
    }
  }

  #sidebar-menu {
    margin-top: 60px; // Push menu below the fixed header
    padding: 1rem 0;
    
    .menu-title {
      display: block !important; // Ensure visibility
      padding: 0.75rem 1.5rem 0.5rem 1.5rem;
      color: #6c757d;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 0.5rem;
    }
    
    ul li a, ul li .side-nav-link-ref {
      display: flex;
      align-items: center;
      padding: 0.75rem 1.5rem;
      color: #495057;
      font-size: 0.9rem;
      font-weight: 500;
      text-decoration: none;
      transition: all 0.3s ease;
      border: none;
      background: none;
      
      i {
        width: 20px;
        height: 20px;
        margin-right: 0.75rem;
        font-size: 1rem;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #6c757d;
        flex-shrink: 0;
      }
      
      span {
        flex: 1;
      }
      
      &:hover, &.active {
        background-color: #e3f2fd;
        color: #4A6CF7;
        
        i {
          color: #4A6CF7;
        }
      }
    }
    
    .sub-menu {
      background-color: #f8f9fa;
      
      li a {
        padding-left: 3.5rem;
        font-size: 0.85rem;
        color: #6c757d;
        
        &:hover, &.active {
          background-color: #e3f2fd;
          color: #4A6CF7;
        }
      }
    }
  }
  
</style>
