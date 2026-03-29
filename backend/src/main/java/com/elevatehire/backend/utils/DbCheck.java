package com.elevatehire.backend.utils;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.Statement;

public class DbCheck {
    public static void main(String[] args) {
        String url = "jdbc:mysql://localhost:3306/elevatehire?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true";
        String user = "root";
        String password = "root";
        
        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
            Connection conn = DriverManager.getConnection(url, user, password);
            System.out.println("Connection successful!");
            Statement stmt = conn.createStatement();
            
            String[] tables = {"users", "candidates", "interviewers", "organizations"};
            for (String table : tables) {
                System.out.println("\nSchema for " + table + ":");
                ResultSet rs = stmt.executeQuery("DESCRIBE " + table);
                while (rs.next()) {
                    System.out.println("- " + rs.getString(1) + " (" + rs.getString(2) + ") " + (rs.getString(3).equals("NO") ? "NOT NULL" : "NULL"));
                }
            }
            
            System.out.println("\nUsers in database:");
            ResultSet rsUsers = stmt.executeQuery("SELECT id, email, role, is_approved, status FROM users");
            while (rsUsers.next()) {
                System.out.println("ID: " + rsUsers.getLong("id") + ", Email: " + rsUsers.getString("email") + ", Role: " + rsUsers.getString("role") + ", Approved: " + rsUsers.getBoolean("is_approved") + ", Status: " + rsUsers.getString("status"));
            }
            
            conn.close();
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
