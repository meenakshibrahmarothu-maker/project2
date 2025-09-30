sap.ui.define([
  "sap/ui/core/mvc/JSView"
], function (JSView) {
  "use strict";

  return JSView.extend("fiori.weatherapp.view.Main", {
    getControllerName: function () {
      return "fiori.weatherapp.controller.Main";
    },

    createContent: function (oController) {
      // input + fetch button
      var oInput = new sap.m.Input("cityInput", {
        placeholder: "Enter city (e.g. London)",
        width: "320px",
        liveChange: function (o) {
          sap.ui.getCore().getModel("weatherModel").setProperty("/city", o.getParameter("value"));
        }
      });

      var oFetchBtn = new sap.m.Button({
        text: "Fetch Weather",
        type: "Emphasized",
        press: function () { oController.onFetch(); }
      });

      var oHeaderPanel = new sap.m.Panel({
        headerText: "Current Weather",
        expandable: false,
        content: [
          new sap.m.VBox({
            width: "100%",
            items: [
              new sap.m.HBox({ justifyContent: "SpaceBetween", items: [
                new sap.m.Text({ text: "City:", design: "Bold" }),
                new sap.m.Text({ text: "{weatherModel>/city}" })
              ]}),
              new sap.m.HBox({ justifyContent: "SpaceBetween", items: [
                new sap.m.Text({ text: "Temperature:", design: "Bold" }),
                new sap.m.Text({ text: "{weatherModel>/temperature}" })
              ]}),
              new sap.m.HBox({ justifyContent: "SpaceBetween", items: [
                new sap.m.Text({ text: "Condition:", design: "Bold" }),
                new sap.m.HBox({
                  items: [
                    new sap.m.Text({ text: "{weatherModel>/condition}" }),
                    new sap.m.Text({ text: "{weatherModel>/lastFetchTime}", tooltip: "Last fetched" })
                  ]
                })
              ]})
            ]
          })
        ]
      });

      // CRUD buttons
      var oCreate = new sap.m.Button({ text: "Create", press: function(){ oController.onCreate(); }});
      var oUpdate = new sap.m.Button({ text: "Update", press: function(){ oController.onUpdate(); }}).addStyleClass("sapUiTinyMarginBegin");
      var oDelete = new sap.m.Button({ text: "Delete", type: "Reject", press: function(){ oController.onDelete(); }}).addStyleClass("sapUiTinyMarginBegin");

      // Saved cities table (select to load)
      var oTable = new sap.m.Table("savedTable", {
        headerText: "Saved Cities",
        mode: "SingleSelectMaster",
        columns: [
          new sap.m.Column({ header: new sap.m.Label({ text: "City" }) }),
          new sap.m.Column({ header: new sap.m.Label({ text: "Temperature" }) }),
          new sap.m.Column({ header: new sap.m.Label({ text: "Condition" }) })
        ],
        itemPress: function(oEvent){
          // load selected into header
          var oItem = oEvent.getParameter("listItem");
          var ctx = oItem.getBindingContext("weatherModel");
          var data = ctx.getObject();
          sap.ui.getCore().getModel("weatherModel").setProperty("/", {
            city: data.city,
            temperature: data.temperature,
            condition: data.condition,
            savedCities: sap.ui.getCore().getModel("weatherModel").getProperty("/savedCities"),
            lastFetchTime: sap.ui.getCore().getModel("weatherModel").getProperty("/lastFetchTime")
          });
        }
      });

      var oTemplate = new sap.m.ColumnListItem({
        cells: [
          new sap.m.Text({ text: "{weatherModel>city}" }),
          new sap.m.Text({ text: "{weatherModel>temperature}" }),
          new sap.m.Text({ text: "{weatherModel>condition}" })
        ]
      });
      oTable.bindItems("weatherModel>/savedCities", oTemplate);

      // Page
      return new sap.m.Page({
        title: "Fiori Weather App",
        content: [
          new sap.m.HBox({ alignItems: "Center", items: [ oInput, oFetchBtn ]}).addStyleClass("sapUiSmallMarginBottom"),
          oHeaderPanel,
          new sap.m.HBox({ items: [ oCreate, oUpdate, oDelete ]}).addStyleClass("sapUiSmallMarginTop"),
          oTable
        ]
      });
    }
  });
});
