import { useEffect, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

import "./App.css";

export default function App() {
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedDate, setSelectedDate] = useState("");

  const MONTHLY_BUDGET = 10000;

  const [formData, setFormData] = useState({
    title: "",
    amount: "",
    type: "expense",
    category: "Food",
  });

  // Fetch transactions
  const getTransactions = async () => {
    const res = await fetch("http://localhost:3000/api/transactions");

    const data = await res.json();

    setTransactions(data);
    setFilteredTransactions(data);
  };

  useEffect(() => {
    getTransactions();
  }, []);

  // Filter transactions
  useEffect(() => {
    let filtered = [...transactions];

    if (selectedCategory !== "All") {
      filtered = filtered.filter((item) => item.category === selectedCategory);
    }

    if (selectedDate) {
      filtered = filtered.filter((item) => {
        const itemDate = new Date(item.date).toISOString().split("T")[0];

        return itemDate === selectedDate;
      });
    }

    setFilteredTransactions(filtered);
  }, [selectedCategory, selectedDate, transactions]);

  // Handle input change
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Add transaction
  const handleSubmit = async (e) => {
    e.preventDefault();

    await fetch("http://localhost:3000/api/transactions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    });

    setFormData({
      title: "",
      amount: "",
      type: "expense",
      category: "Food",
    });

    getTransactions();
  };

  // Delete transaction
  const deleteTransaction = async (id) => {
    await fetch(`http://localhost:3000/api/transactions/${id}`, {
      method: "DELETE",
    });

    getTransactions();
  };

  const totalExpense = filteredTransactions
    .filter((item) => item.type === "expense")
    .reduce((acc, item) => acc + Number(item.amount), 0);

  const totalIncome = filteredTransactions
    .filter((item) => item.type === "income")
    .reduce((acc, item) => acc + Number(item.amount), 0);

  const categoryData = [];

  const expenseCategories = {};

  filteredTransactions.forEach((item) => {
    if (item.type === "expense") {
      if (expenseCategories[item.category]) {
        expenseCategories[item.category] += Number(item.amount);
      } else {
        expenseCategories[item.category] = Number(item.amount);
      }
    }
  });

  for (let key in expenseCategories) {
    categoryData.push({
      name: key,
      value: expenseCategories[key],
    });
  }

  const monthlyData = [];

  const monthlyMap = {};

  transactions.forEach((item) => {
    const month = new Date(item.date).toLocaleString("default", {
      month: "short",
    });

    if (!monthlyMap[month]) {
      monthlyMap[month] = 0;
    }

    if (item.type === "expense") {
      monthlyMap[month] += Number(item.amount);
    }
  });

  for (let key in monthlyMap) {
    monthlyData.push({
      month: key,
      expense: monthlyMap[key],
    });
  }

  return (
    <div className="container">
      <h1>Expense Tracker</h1>

      <form className="form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Title"
          name="title"
          value={formData.title}
          onChange={handleChange}
        />

        <input
          type="number"
          placeholder="Amount"
          name="amount"
          value={formData.amount}
          onChange={handleChange}
        />

        <select name="type" value={formData.type} onChange={handleChange}>
          <option value="expense">expense</option>
          <option value="income">income</option>
        </select>

        <select
          name="category"
          value={formData.category}
          onChange={handleChange}
        >
          <option>Food</option>
          <option>Travel</option>
          <option>Shopping</option>
          <option>Salary</option>
          <option>Bills</option>
        </select>

        <button type="submit">Add Transaction</button>
      </form>

      <div className="filters">
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="All">All Categories</option>
          <option value="Food">Food</option>
          <option value="Travel">Travel</option>
          <option value="Shopping">Shopping</option>
          <option value="Salary">Salary</option>
          <option value="Bills">Bills</option>
        </select>

        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
        />
      </div>

      <div className="transactions">
        {filteredTransactions.map((item) => (
          <div className="card" key={item._id}>
            <div>
              <h3>{item.title}</h3>
              <p>{item.category}</p>
            </div>

            <div>
              <span>
                {item.type === "expense" ? "- " : "+ "}₹{item.amount}
              </span>

              <button onClick={() => deleteTransaction(item._id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="analytics">
        <h2>Analytics</h2>

        <p>Total Income: ₹{totalIncome}</p>
        <p>Total Expense: ₹{totalExpense}</p>
        <p>Balance: ₹{totalIncome - totalExpense}</p>

        {totalExpense > MONTHLY_BUDGET && (
          <p>
            Budget Alert: You crossed your monthly budget of ₹{MONTHLY_BUDGET}
          </p>
        )}

        <h3>Expense Category Chart</h3>

        <PieChart width={300} height={300}>
          <Pie
            data={categoryData}
            dataKey="value"
            nameKey="name"
            outerRadius={100}
            label
          >
            {categoryData.map((entry, index) => (
              <Cell key={index} />
            ))}
          </Pie>

          <Tooltip />
        </PieChart>

        <h3>Monthly Expense Graph</h3>

        <BarChart width={500} height={300} data={monthlyData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="month" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="expense" fill="skyblue" barSize={60} />
        </BarChart>
      </div>
    </div>
  );
}
