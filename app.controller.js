sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/m/MessageToast",
  "sap/m/MessageBox"
], function (Controller, MessageToast, MessageBox) {
  "use strict";

  return Controller.extend("fiori.weatherapp.controller.Main", {
    onInit: function () {
      this.oModel = sap.ui.getCore().getModel("weatherModel");
      if (!this.oModel) {
        this.oModel = new sap.ui.model.json.JSONModel({
          city: "",
          temperature: "",
          condition: "",
          savedCities: [],
          lastFetchTime: ""
        });
        sap.ui.getCore().setModel(this.oModel, "weatherModel");
      }
    },

    onFetch: function () {
      var sCity = this.oModel.getProperty("/city") || sap.ui.getCore().byId("cityInput").getValue();
      if (!sCity) { MessageToast.show("Enter a city"); return; }

      var sKey = "YOUR_KEY"; // <<< REPLACE with your OpenWeather key
      var sUrl = "https://api.openweathermap.org/data/2.5/weather?q=" + encodeURIComponent(sCity) + "&appid=" + sKey + "&units=metric";

      fetch(sUrl).then(function(resp){
        if (!resp.ok) throw new Error("City not found or API error (" + resp.status + ")");
        return resp.json();
      }).then(function(data){
        var sName = data.name || sCity;
        var sTemp = (data.main && data.main.temp !== undefined) ? data.main.temp + " °C" : "";
        var sCond = (data.weather && data.weather[0] && data.weather[0].description) ? data.weather[0].description : "";

        this.oModel.setProperty("/city", sName);
        this.oModel.setProperty("/temperature", sTemp);
        this.oModel.setProperty("/condition", sCond);
        this.oModel.setProperty("/lastFetchTime", new Date().toLocaleString());
        MessageToast.show("Weather fetched for " + sName);
      }.bind(this)).catch(function(err){
        MessageBox.error("Fetch failed: " + err.message);
      });
    },

    onCreate: function () {
      var city = this.oModel.getProperty("/city");
      var temp = this.oModel.getProperty("/temperature");
      var cond = this.oModel.getProperty("/condition");
      if (!city || !temp || !cond) { MessageToast.show("Fetch weather first"); return; }

      var arr = this.oModel.getProperty("/savedCities") || [];
      if (arr.some(function(i){ return i.city.toLowerCase() === city.toLowerCase(); })) {
        MessageToast.show("City already saved");
        return;
      }
      arr.push({ city: city, temperature: temp, condition: cond });
      this.oModel.setProperty("/savedCities", arr);
      MessageToast.show("City saved");
    },

    onUpdate: function () {
      var city = this.oModel.getProperty("/city");
      if (!city) { MessageToast.show("No city selected to update"); return; }
      var arr = this.oModel.getProperty("/savedCities") || [];
      var idx = arr.findIndex(function(i){ return i.city.toLowerCase() === city.toLowerCase(); });
      if (idx === -1) { MessageToast.show("City not found in saved list"); return; }
      arr[idx].temperature = this.oModel.getProperty("/temperature");
      arr[idx].condition = this.oModel.getProperty("/condition");
      this.oModel.setProperty("/savedCities", arr);
      MessageToast.show("Saved city updated");
    },

    onDelete: function () {
      var city = this.oModel.getProperty("/city");
      if (!city) { MessageToast.show("No city selected to delete"); return; }
      var arr = this.oModel.getProperty("/savedCities") || [];
      var filtered = arr.filter(function(i){ return i.city.toLowerCase() !== city.toLowerCase(); });
      this.oModel.setProperty("/savedCities", filtered);
      MessageToast.show("City deleted (if it existed)");
    }

  });
});
