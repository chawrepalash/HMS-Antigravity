package com.hospital.hospital_management_system;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/patients")
@CrossOrigin(origins = "*")
public class PatientController {

    // =========================================
    // DATABASE CONNECTION
    // =========================================

    @Value("${spring.datasource.url}")
    private String DB_URL;

    @Value("${spring.datasource.username}")
    private String DB_USER;

    @Value("${spring.datasource.password}")
    private String DB_PASS;

    // =========================================
    // DATABASE INITIALIZATION (Self-Healing Table Creator)
    // =========================================

    private void ensureTableExists() {
        String sql = "CREATE TABLE IF NOT EXISTS patients (" +
                "patient_id INT PRIMARY KEY, " +
                "patient_name VARCHAR(255) NOT NULL, " +
                "mobile_number VARCHAR(20) NOT NULL, " +
                "disease VARCHAR(255) NOT NULL, " +
                "ward VARCHAR(255) NOT NULL, " +
                "admit_date DATE NOT NULL" +
                ")";

        try (
                Connection conn = DriverManager.getConnection(DB_URL, DB_USER, DB_PASS);
                PreparedStatement pst = conn.prepareStatement(sql)
        ) {
            pst.executeUpdate();
        } catch (Exception e) {
            System.err.println("Table auto-creation failed: " + e.getMessage());
            e.printStackTrace();
        }
    }

    // =========================================
    // ADMIT PATIENT API
    // =========================================

    @PostMapping("/admit")
    public String admitPatient(@RequestBody PatientRequest request) {
        ensureTableExists();

        String sql =
                "INSERT INTO patients " +
                        "(patient_id, patient_name, mobile_number, disease, ward, admit_date) " +
                        "VALUES (?, ?, ?, ?, ?, ?)";

        try (
                Connection conn = DriverManager.getConnection(DB_URL, DB_USER, DB_PASS);

                PreparedStatement pst = conn.prepareStatement(sql)
        ) {

            pst.setInt(1, request.getId());
            pst.setString(2, request.getName());
            pst.setString(3, request.getMobile());
            pst.setString(4, request.getDisease());
            pst.setString(5, request.getWard());

            pst.setDate(6, new java.sql.Date(System.currentTimeMillis()));

            pst.executeUpdate();

            return "Patient Saved Successfully In Cloud Database!";

        } catch (Exception e) {

            e.printStackTrace();

            return "Backend Error: " + e.getMessage();
        }
    }

    // =========================================
    // FETCH ALL PATIENTS API
    // =========================================

    @GetMapping("/all")
    public List<Map<String, Object>> getAllPatients() {
        ensureTableExists();

        List<Map<String, Object>> patientsList = new ArrayList<>();

        String sql =
                "SELECT patient_id, patient_name, mobile_number, disease, ward, admit_date " +
                        "FROM patients";

        try (
                Connection conn = DriverManager.getConnection(DB_URL, DB_USER, DB_PASS);

                PreparedStatement pst = conn.prepareStatement(sql);

                ResultSet rs = pst.executeQuery()
        ) {

            while (rs.next()) {

                Map<String, Object> patient = new HashMap<>();

                patient.put("id", rs.getInt("patient_id"));
                patient.put("name", rs.getString("patient_name"));
                patient.put("mobile", rs.getString("mobile_number"));
                patient.put("disease", rs.getString("disease"));
                patient.put("ward", rs.getString("ward"));
                patient.put("admitDate", rs.getDate("admit_date"));

                patientsList.add(patient);
            }

        } catch (Exception e) {

            e.printStackTrace();
        }

        return patientsList;
    }
}

// =========================================
// REQUEST MODEL
// =========================================

class PatientRequest {

    private int id;
    private String name;
    private String mobile;
    private String disease;
    private String ward;

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getMobile() {
        return mobile;
    }

    public void setMobile(String mobile) {
        this.mobile = mobile;
    }

    public String getDisease() {
        return disease;
    }

    public void setDisease(String disease) {
        this.disease = disease;
    }

    public String getWard() {
        return ward;
    }

    public void setWard(String ward) {
        this.ward = ward;
    }
}