import { Component } from '@angular/core';
import { NavBarAdminComponent } from "../../Nav-Bar-Admin/nav-bar-admin/nav-bar-admin.component";
import { FaqItem } from '../../Interfaces/FaqItem';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';   // ✅ added

@Component({
  selector: 'app-admin-help',
  imports: [NavBarAdminComponent, CommonModule, FormsModule],
  templateUrl: './admin-help.component.html',
  styleUrl: './admin-help.component.css'
})
export class AdminHelpComponent {
  searchQuery: string = '';
  selectedCategory: string = 'all';
  isSearching: boolean = false;

  constructor(private route: ActivatedRoute) {}   // ✅ inject ActivatedRoute

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const categoryFromUrl = params['category'];
      if (categoryFromUrl && this.categories.some(c => c.value === categoryFromUrl)) {
        this.selectedCategory = categoryFromUrl;
      } else {
        this.selectedCategory = 'all'; // fallback if invalid
      }
      console.log('Help page loaded with category:', this.selectedCategory);
    });
  }
  
  allFaqItems: FaqItem[] = [
    {
      question: "What do the Different Admin accounts mean ?",
      answer: " There are two admin accounts.\n Head Admin: Is an admin with full access to the system,  . \n Admin: Is a normal admin account with restricted access set by head admins upon creation and/or by editing the normal admin's access role",
      isOpen: false,
      category: "account",
      keywords: ["account", "access"]
    },
    {
      question: "Why do I have to register to be a user?",
      answer: "Registration is required to ensure security, track your activities, provide personalized services, and maintain account-specific data. It also helps us verify users and prevent unauthorized access to the platform.",
      isOpen: false,
      category: "registration",
      keywords: ["register", "user", "security", "account", "verification"]
    },
    {
      question: "How do I change my password?",
      answer: "1. Click Profile tab.\n 2. Scroll down to Passwords inputs'.\n 3. Enter your Password.\n 4. Re-input your password to confirm your password.\n  5.Click the save button.",
      isOpen: false,
      category: "Profile",
      keywords: ["password", "change"]
    },
    {
      question: "How do I update my profile information?",
      answer: "1. Log into your account.\n 2. Navigate to 'Profile Settings'.\n 3. Edit the information you want to change.\n 4. Click 'Save Changes' to update your profile.",
      isOpen: false,
      category: "account",
      keywords: ["profile", "update", "edit", "information", "settings"]
    },
    {
      question: "How do I create a new admin account?",
      answer: "1. Navigate to Admin Management.\n 2. Click 'Add New Admin'.\n 3. Fill in the required information.\n 4. Set appropriate permissions.\n 5. Click 'Create Admin' to save.",
      isOpen: false,
      category: "account",
      keywords: ["admin", "create", "new", "management", "permissions"]
    },
    {
      question: "How do I create a new admin account?",
      answer: "1. Navigate to Admin Management.\n 2. Click 'Add New Admin'.\n 3. Fill in the required information.\n 4. Set appropriate permissions.\n 5. Click 'Create Admin' to save.",
      isOpen: false,
      category: "products",
      keywords: ["products", "create", "update", "management", "delete"]
    },
    {
      question: "How do I manage user permissions?",
      answer: "1. Go to User Management section.\n 2. Select the user you want to modify.\n 3. Click 'Edit Permissions'.\n 4. Adjust the permission settings as needed.\n 5. Save the changes.",
      isOpen: false,
      category: "account",
      keywords: ["permissions", "user", "manage", "edit", "access"]
    }
  ];

  categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'employees', label: 'Employees' },
    { value: 'inventory', label: 'Inventory' },
    { value: 'delivery', label: 'Delivery' },
     { value: 'expenditure', label: 'Expenditure' },
    { value: 'orders', label: 'Orders' },
    { value: 'events', label: 'Events' },
    { value: 'donations', label: 'Donations' },
    { value: 'reports', label: 'Reports' },
    { value: 'products', label: 'Products' }
  ];

  get filteredFaqItems(): FaqItem[] {
    let filtered = this.allFaqItems;

    // Filter by category
    if (this.selectedCategory !== 'all') {
      filtered = filtered.filter(item => item.category === this.selectedCategory);
    }

    // Filter by search query
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase().trim();
      filtered = filtered.filter(item => {
        const questionMatch = item.question.toLowerCase().includes(query);
        const answerMatch = item.answer.toLowerCase().includes(query);
        const keywordMatch = item.keywords?.some(keyword => 
          keyword.toLowerCase().includes(query)
        );
        return questionMatch || answerMatch || keywordMatch;
      });
    }

    // Sort by relevance (exact matches first, then partial matches)
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase().trim();
      filtered.sort((a, b) => {
        const aExactMatch = a.question.toLowerCase().includes(query) || 
                           a.keywords?.some(k => k.toLowerCase() === query);
        const bExactMatch = b.question.toLowerCase().includes(query) || 
                           b.keywords?.some(k => k.toLowerCase() === query);
        
        if (aExactMatch && !bExactMatch) return -1;
        if (!aExactMatch && bExactMatch) return 1;
        return 0;
      });
    }

    return filtered;
  }

  get hasResults(): boolean {
    return this.filteredFaqItems.length > 0;
  }

  get searchResultText(): string {
    const count = this.filteredFaqItems.length;
    const total = this.allFaqItems.length;
    
    if (this.searchQuery.trim() || this.selectedCategory !== 'all') {
      return `Showing ${count} of ${total} questions`;
    }
    return `${total} questions available`;
  }

  onSearchChange(): void {
    this.closeAllAnswers();
  }

  onSearchSubmit(): void {
    if (!this.searchQuery.trim()) {
      return;
    }

    this.isSearching = true;
    this.closeAllAnswers();

    setTimeout(() => {
      this.isSearching = false;
      console.log('Search performed:', this.searchQuery);
      if (this.hasResults) {
        this.scrollToResults();
      }
    }, 300);
  }

  onCategoryChange(): void {
    this.closeAllAnswers();
    console.log('Category changed to:', this.selectedCategory);
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.selectedCategory = 'all';
    this.isSearching = false;
    this.closeAllAnswers();
    console.log('Search and filters cleared');
  }

  toggleAnswer(index: number): void {
    const actualItem = this.filteredFaqItems[index];
    this.allFaqItems.forEach(item => {
      if (item !== actualItem) {
        item.isOpen = false;
      }
    });
    actualItem.isOpen = !actualItem.isOpen;
    console.log('FAQ item toggled:', actualItem.question);
  }

  closeAllAnswers(): void {
    this.allFaqItems.forEach(item => {
      item.isOpen = false;
    });
  }

  formatAnswer(answer: string): string {
    return answer.replace(/\n/g, '<br>');
  }

  highlightSearchTerm(text: string): string {
    if (!this.searchQuery.trim()) return text;
    const query = this.searchQuery.trim();
    const regex = new RegExp(`(${query})`, 'gi');
    return text.replace(regex, '<mark>$1</mark>');
  }

  private scrollToResults(): void {
    const faqContainer = document.querySelector('.faq-container');
    if (faqContainer) {
      faqContainer.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'start' 
      });
    }
  }

  getPopularSearches(): string[] {
    return ['password', 'admin', 'profile', 'registration', 'permissions'];
  }

  onQuickSearch(term: string): void {
    this.searchQuery = term;
    this.onSearchSubmit();
  }

  openHelpDocument(): void {
    window.open('assets/HelpDocument.pdf', '_blank');
  }
}
