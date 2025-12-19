#define _WIN32_WINNT 0x0A00
#include "httplib.h"
#include "json.hpp"
#include <iostream> // For logging
#include <string>
#include <vector>


using json = nlohmann::json;

std::vector<json> gadgets;

int main() {
  httplib::Server svr;

  // Serve frontend folder
  svr.set_mount_point("/", "./public");

  // Test endpoint to confirm server is running
  svr.Get("/ping", [](const httplib::Request &, httplib::Response &res) {
    std::cout << "[INFO] /ping accessed" << std::endl;
    res.set_content("Server is running!", "text/plain");
  });

  // Add gadget endpoint
  svr.Post("/add", [](const httplib::Request &req, httplib::Response &res) {
    auto data = json::parse(req.body);
    gadgets.push_back(data);
    std::cout << "[INFO] Gadget added: " << data.dump() << std::endl;
    res.set_content("{\"status\":\"added\"}", "application/json");
  });

  // List gadgets endpoint
  svr.Get("/list", [](const httplib::Request &, httplib::Response &res) {
    json out = gadgets;
    std::cout << "[INFO] /list accessed. Total gadgets: " << gadgets.size()
              << std::endl;
    res.set_content(out.dump(), "application/json");
  });

  // Edit gadget endpoint
  svr.Put("/edit", [](const httplib::Request &req, httplib::Response &res) {
    try {
      if (req.has_param("id")) {
        int id = std::stoi(req.get_param_value("id"));
        if (id >= 0 && id < (int)gadgets.size()) {
          auto data = json::parse(req.body);
          if (data.count("name") > 0) {
            gadgets[id]["name"] = data["name"];
            std::cout << "[INFO] Gadget " << id << " edited" << std::endl;
            res.set_content("{\"status\":\"edited\"}", "application/json");
            return;
          }
        }
      }
    } catch (const std::exception &e) {
      std::cerr << "[ERROR] Edit failed: " << e.what() << std::endl;
    }
    res.status = 400;
    res.set_content("{\"status\":\"error\"}", "application/json");
  });

  // Delete gadget endpoint
  svr.Delete(
      "/delete", [](const httplib::Request &req, httplib::Response &res) {
        try {
          if (req.has_param("id")) {
            int id = std::stoi(req.get_param_value("id"));
            if (id >= 0 && id < (int)gadgets.size()) {
              gadgets.erase(gadgets.begin() + id);
              std::cout << "[INFO] Gadget " << id << " deleted" << std::endl;
              res.set_content("{\"status\":\"deleted\"}", "application/json");
              return;
            }
          }
        } catch (const std::exception &e) {
          std::cerr << "[ERROR] Delete failed: " << e.what() << std::endl;
        }
        res.status = 400;
        res.set_content("{\"status\":\"error\"}", "application/json");
      });

  std::cout
      << "[INFO] Smart Gadget Planner server running at http://localhost:8080"
      << std::endl;
  svr.listen("0.0.0.0", 8080);
}
