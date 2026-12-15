import { PurchaseEntry } from "@/types/Purchases";
import toast from "react-hot-toast";

const BASE_URL = "/api";

// Optional store filter appended to list/summary/search/report URLs.
const branchQuery = (branch: string) =>
  branch ? `&branch=${encodeURIComponent(branch)}` : "";

const handleApiError = async (response: Response, api: string) => {
  if (response.status === 401 && api !== "/auth") {
    window.location.href = "/login";
    throw new Error("Unauthorized");
  }

  const data = await response.json();

  if (data) {
    const message = data.message || "Something went wrong";
    toast.error(message);
    throw new Error(message);
  } else {
    const message = "Network error";
    toast.error(message);
    throw new Error(message);
  }
};

export const apiClient = {
  auth: {
    login: async (credentials: { phone: string; password: string }) => {
      const response = await fetch(`${BASE_URL}/auth`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(credentials),
      });

      if (!response.ok) {
        return handleApiError(response, "/auth");
      }

      return response.json();
    },
  },

  category: {
    create: async (name: string) => {
      const response = await fetch(`${BASE_URL}/category`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${localStorage.getItem("pos-auth-token")}`,
        },
        body: JSON.stringify({ name }),
      });

      if (!response.ok) {
        return handleApiError(response, "/category");
      }
      return response.json();
    },

    get: async () => {
      const response = await fetch(`${BASE_URL}/category`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${localStorage.getItem("pos-auth-token")}`,
        },
      });

      if (!response.ok) {
        return handleApiError(response, "/category");
      }
      return response.json();
    },
  },

  food: {
    create: async (foodData: {
      name: string;
      category: { name: string; _id: string };
      quantity: number;
      price: number;
      image: string;
    }) => {
      const response = await fetch(`${BASE_URL}/food`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${localStorage.getItem("pos-auth-token")}`,
        },
        body: JSON.stringify(foodData),
      });

      if (!response.ok) {
        return handleApiError(response, "/food");
      }
      return response.json();
    },

    get: async () => {
      const response = await fetch(`${BASE_URL}/food`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${localStorage.getItem("pos-auth-token")}`,
        },
      });

      if (!response.ok) {
        return handleApiError(response, "/food");
      }
      return response.json();
    },

    update: async (id: string, foodData: {
      quantity: number;
      price: number;
      inStock: boolean
    }) => {
      const response = await fetch(`${BASE_URL}/food/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${localStorage.getItem("pos-auth-token")}`,
        },
        body: JSON.stringify(foodData),
      });

      if (!response.ok) {
        return handleApiError(response, "/food");
      }
      return response.json();
    },

    delete: async (id: string) => {
      const response = await fetch(`${BASE_URL}/food/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${localStorage.getItem("pos-auth-token")}`,
        },
      });

      if (!response.ok) {
        return handleApiError(response, "/food");
      }
      return response;
    },
  },

  expenses: {
    create: async (expenses: Array<{
      name: string;
      amount: number;
      description?: string;
      branchId: string;
      paymentMethod: 'Cash' | 'Transfer' | 'Card' | 'Other';
      dateCreated: string;
    }>) => {
      const response = await fetch(`${BASE_URL}/expenses`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${localStorage.getItem("pos-auth-token")}`,
        },
        body: JSON.stringify({ expenses }),
      });

      if (!response.ok) {
        return handleApiError(response, "/expenses");
      }
      return response.json();
    },

    // Amount + count for all time (period "all") or a month ("YYYY-MM").
    totals: async (period: string, branch: string = "") => {
      const response = await fetch(`${BASE_URL}/expenses?totals=${period}${branchQuery(branch)}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${localStorage.getItem("pos-auth-token")}`,
        },
      });

      if (!response.ok) {
        return handleApiError(response, "/expenses");
      }
      return response.json();
    },

    byDate: async (date: string, branch: string = "") => {
      const response = await fetch(`${BASE_URL}/expenses?date=${date}${branchQuery(branch)}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${localStorage.getItem("pos-auth-token")}`,
        },
      });

      if (!response.ok) {
        return handleApiError(response, "/expenses");
      }
      return response.json();
    },

    summary: async (date: string, branch: string = "") => {
      const response = await fetch(`${BASE_URL}/expenses?summary=${date}${branchQuery(branch)}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${localStorage.getItem("pos-auth-token")}`,
        },
      });

      if (!response.ok) {
        return handleApiError(response, "/expenses");
      }
      return response.json();
    },

    search: async (query: string, branch: string = "") => {
      const response = await fetch(`${BASE_URL}/expenses?search=${encodeURIComponent(query)}${branchQuery(branch)}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${localStorage.getItem("pos-auth-token")}`,
        },
      });

      if (!response.ok) {
        return handleApiError(response, "/expenses");
      }
      return response.json();
    },

    update: async (id: string, expensesData: {
      name: string;
      amount: number;
      description: string;
      branchId: string;
      paymentMethod: 'Cash' | 'Transfer' | 'Card' | 'Other';
      dateCreated: string
    }) => {
      const response = await fetch(`${BASE_URL}/expenses/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${localStorage.getItem("pos-auth-token")}`,
        },
        body: JSON.stringify(expensesData),
      });

      if (!response.ok) {
        return handleApiError(response, "/expenses");
      }
      return response.json();
    },

    delete: async (id: string) => {
      const response = await fetch(`${BASE_URL}/expenses/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${localStorage.getItem("pos-auth-token")}`,
        },
      });

      if (!response.ok) {
        return handleApiError(response, "/expenses");
      }
      return response;
    },
    downloadReport: async (startDate: string, endDate: string, branch: string = "") => {
      const response = await fetch(
        `/api/expenses/download?startDate=${startDate}&endDate=${endDate}${branchQuery(branch)}`
      );
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${branch ? `${branch}-` : ''}expenses-${startDate}-to-${endDate}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    }
  },

  purchases: {
    create: async (purchases: Array<PurchaseEntry>) => {
      const response = await fetch(`${BASE_URL}/purchases`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${localStorage.getItem("pos-auth-token")}`,
        },
        body: JSON.stringify({ purchases }),
      });

      if (!response.ok) {
        return handleApiError(response, "/purchases");
      }
      return response.json();
    },

    // Amount + count for all time (period "all") or a month ("YYYY-MM").
    totals: async (period: string, branch: string = "") => {
      const response = await fetch(`${BASE_URL}/purchases?totals=${period}${branchQuery(branch)}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${localStorage.getItem("pos-auth-token")}`,
        },
      });

      if (!response.ok) {
        return handleApiError(response, "/purchases");
      }
      return response.json();
    },

    byDate: async (date: string, branch: string = "") => {
      const response = await fetch(`${BASE_URL}/purchases?date=${date}${branchQuery(branch)}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${localStorage.getItem("pos-auth-token")}`,
        },
      });

      if (!response.ok) {
        return handleApiError(response, "/purchases");
      }
      return response.json();
    },

    summary: async (date: string, branch: string = "") => {
      const response = await fetch(`${BASE_URL}/purchases?summary=${date}${branchQuery(branch)}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${localStorage.getItem("pos-auth-token")}`,
        },
      });

      if (!response.ok) {
        return handleApiError(response, "/purchases");
      }
      return response.json();
    },

    search: async (query: string, branch: string = "") => {
      const response = await fetch(`${BASE_URL}/purchases?search=${encodeURIComponent(query)}${branchQuery(branch)}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${localStorage.getItem("pos-auth-token")}`,
        },
      });

      if (!response.ok) {
        return handleApiError(response, "/purchases");
      }
      return response.json();
    },

    update: async (id: string, purchasesData: PurchaseEntry) => {
      const response = await fetch(`${BASE_URL}/purchases/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${localStorage.getItem("pos-auth-token")}`,
        },
        body: JSON.stringify(purchasesData),
      });

      if (!response.ok) {
        return handleApiError(response, "/purchases");
      }
      return response.json();
    },

    delete: async (id: string) => {
      const response = await fetch(`${BASE_URL}/purchases/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${localStorage.getItem("pos-auth-token")}`,
        },
      });

      if (!response.ok) {
        return handleApiError(response, "/purchases");
      }
      return response;
    },
    downloadReport: async (startDate: string, endDate: string, branch: string = "") => {
      const response = await fetch(
        `/api/purchases/download?startDate=${startDate}&endDate=${endDate}${branchQuery(branch)}`
      );
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${branch ? `${branch}-` : ''}purchases-${startDate}-to-${endDate}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    }
  },

  branches: {
    // The business's full store list (not just stores that already have orders).
    available: async () => {
      const response = await fetch(`${BASE_URL}/branches/available`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) {
        return handleApiError(response, "/branches");
      }
      return response.json();
    },

    list: async () => {
      const response = await fetch(`${BASE_URL}/branches`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${localStorage.getItem("pos-auth-token")}`,
        },
      });

      if (!response.ok) {
        return handleApiError(response, "/branches");
      }
      return response.json();
    },
  },

  order: {
    // Sales total for all time (period "all") or a month (period "YYYY-MM").
    totals: async (period: string, isSpecialOrder: boolean = false, branch: string = "") => {
      const response = await fetch(`${BASE_URL}/order?totals=${period}&isSpecialOrder=${isSpecialOrder}${branchQuery(branch)}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${localStorage.getItem("pos-auth-token")}`,
        },
      });

      if (!response.ok) {
        return handleApiError(response, "/order");
      }
      return response.json();
    },

    summary: async (date: string, isSpecialOrder: boolean = false, branch: string = "") => {
      const response = await fetch(`${BASE_URL}/order?summary=${date}&isSpecialOrder=${isSpecialOrder}${branch ? `&branch=${encodeURIComponent(branch)}` : ""}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${localStorage.getItem("pos-auth-token")}`,
        },
      });

      if (!response.ok) {
        return handleApiError(response, "/order");
      }
      return response.json();
    },

    byDate: async (date: string, page: number, limit: number, isSpecialOrder = false, branch: string = "") => {
      const response = await fetch(`${BASE_URL}/order?date=${date}&page=${page}&limit=${limit}&isSpecialOrder=${isSpecialOrder}${branch ? `&branch=${encodeURIComponent(branch)}` : ""}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${localStorage.getItem("pos-auth-token")}`,
        },
      });

      if (!response.ok) {
        return handleApiError(response, "/order");
      }
      return response.json();
    },

    search: async (query: string, page: number, limit: number, isSpecialOrder = false, branch: string = "") => {
      const response = await fetch(`${BASE_URL}/order?search=${query}&page=${page}&limit=${limit}&isSpecialOrder=${isSpecialOrder}${branch ? `&branch=${encodeURIComponent(branch)}` : ""}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${localStorage.getItem("pos-auth-token")}`,
        },
      });

      if (!response.ok) {
        return handleApiError(response, "/order");
      }
      return response.json();
    },

    foodStats: async (date: string, isSpecialOrder = false, branch: string = "") => {
      const response = await fetch(`${BASE_URL}/order?date=${date}&food=true&isSpecialOrder=${isSpecialOrder}${branch ? `&branch=${encodeURIComponent(branch)}` : ""}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${localStorage.getItem("pos-auth-token")}`,
        },
      });

      if (!response.ok) {
        return handleApiError(response, "/order");
      }
      return response.json();
    },

    downloadCsv: async (startDate: string, endDate: string, foodStats: string | boolean = false, isSpecialOrder = false, branch: string = "") => {
      const response = await fetch(
        `/api/order/download?startDate=${startDate}&endDate=${endDate}&foodStats=${foodStats}&isSpecialOrder=${isSpecialOrder}${branchQuery(branch)}`
      );
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${branch ? `${branch}-` : ''}${isSpecialOrder ? 'special-' : ''}${foodStats == true ? 'food' : 'order'}-${startDate}-to-${endDate}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    },

    downloadPaymentMethodCsv: async (startDate: string, endDate: string, isSpecialOrder = false, branch: string = "") => {
      const response = await fetch(
        `/api/order/download?startDate=${startDate}&endDate=${endDate}&paymentMethod=true&isSpecialOrder=${isSpecialOrder}${branchQuery(branch)}`
      );
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${branch ? `${branch}-` : ''}${isSpecialOrder ? 'special-order-' : ''}paymentMethod-${startDate}-to-${endDate}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    }
  }
};
