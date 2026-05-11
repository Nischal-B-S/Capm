sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageBox",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], function (Controller, MessageBox,Filter,FilterOperator) {
    "use strict";

    return Controller.extend("zflibrarybooks.controller.View1", {

        onInit: function () {

            var oLocalModel = new sap.ui.model.json.JSONModel({
                Datass: []
            });

            this.getView().setModel(oLocalModel, "TabModel");

            var oODataModel = this.getOwnerComponent().getModel();

            oODataModel.bindList("/Books").requestContexts()
                .then(function (aContexts) {

                    var aData = aContexts.map(function (oContext) {
                        return oContext.getObject();
                    });

                    oLocalModel.setProperty("/Datass", aData);

                })
                .catch(function (err) {
                    console.error(err);
                });
        },

        OnRowAdd: function () {

            var oTable = this.byId("idtable");
            var oModel = this.getView().getModel("TabModel");

            var aData = oModel.getProperty("/Datass") || [];

            aData.push({
                title: "",
                author: "",
                price: "",
                stock: "",
                location: "",
                genre: ""
            });

            oModel.setProperty("/Datass", aData);

            oTable.clearSelection();
        },

        // =========================
        // ✅ FIXED DELETE FUNCTION
        // =========================
        onDeleteRow: function () {

            var oTable = this.byId("idtable");
            var aIndices = oTable.getSelectedIndices();

            if (!aIndices.length) {
                sap.m.MessageBox.warning("Please select at least one row");
                return;
            }

            var oModel = this.getView().getModel("TabModel");
            var aData = oModel.getProperty("/Datass") || [];

            var aDeleteCalls = [];

            sap.ui.core.BusyIndicator.show(0);

            aIndices.sort((a, b) => b - a);

            aIndices.forEach((iIndex) => {

                var oRow = aData[iIndex];

                if (oRow && oRow.ID) {

                    // 🔥 build exact DELETE URL
                    var sUrl =
                        "/odata/v4/catlog/Books(" +
                        oRow.ID +
                        ")";

                    aDeleteCalls.push(
                        fetch(sUrl, {
                            method: "DELETE",
                            headers: {
                                "Content-Type": "application/json"
                            }
                        })
                    );
                }

                // remove from UI immediately
                aData.splice(iIndex, 1);
            });

            oModel.setProperty("/Datass", aData);
            oTable.clearSelection();

            Promise.all(aDeleteCalls)
                .then((res) => {

                    sap.ui.core.BusyIndicator.hide();

                    sap.m.MessageBox.success("Selected rows deleted successfully");

                })
                .catch((err) => {

                    sap.ui.core.BusyIndicator.hide();

                    console.error(err);

                    sap.m.MessageBox.error("Backend delete failed");
                });
        },

        // =========================
        // YOUR SAVE (UNCHANGED)
        // =========================
        onSave: function () {

            var oTable = this.byId("idtable");
            var oLocalModel = this.getView().getModel("TabModel");
            var oODataModel = this.getOwnerComponent().getModel();

            var aSelectedIndices = oTable.getSelectedIndices();

            if (aSelectedIndices.length === 0) {
                MessageBox.warning("Please select at least one row");
                return;
            }

            var aData = oLocalModel.getProperty("/Datass");

            var aSelectedRows = [];

            aSelectedIndices.forEach(function (iIndex) {
                if (aData[iIndex]) {
                    aSelectedRows.push(aData[iIndex]);
                }
            });

            sap.ui.core.BusyIndicator.show(0);

            var aPromises = aSelectedRows.map(function (oRow) {

                return oODataModel.bindList("/Books").create({
                    title: oRow.title,
                    author: oRow.author,
                    price: oRow.price,
                    stock: oRow.stock,
                    location: oRow.location,
                    genre: oRow.genre
                }).created();

            });

            Promise.all(aPromises)
                .then(() => {
                    MessageBox.success("Saved successfully");
                    oODataModel.refresh();
                })
                .catch(err => {
                    console.error(err);
                    MessageBox.error("Save failed");
                })
                .finally(() => {
                    sap.ui.core.BusyIndicator.hide();
                });
        },

        onUpdate: function () {

            var oTable = this.byId("idtable");
            var oModel = this.getView().getModel("TabModel");

            var aSelectedIndices = oTable.getSelectedIndices();

            if (aSelectedIndices.length === 0) {
                MessageBox.warning("Please select at least one row");
                return;
            }

            var aData = oModel.getProperty("/Datass");

            sap.ui.core.BusyIndicator.show(0);

            var aUpdatePromises = [];

            aSelectedIndices.forEach(function (iIndex) {

                var oRow = aData[iIndex];

                if (oRow && oRow.ID) {

                    var sUrl =
                        "/odata/v4/catlog/Books(" + oRow.ID + ")";

                    aUpdatePromises.push(

                        fetch(sUrl, {
                            method: "PATCH",
                            headers: {
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify({
                                title: oRow.title,
                                author: oRow.author,
                                price: oRow.price,
                                stock: oRow.stock,
                                location: oRow.location,
                                genre: oRow.genre
                            })
                        })

                    );
                }

            });

            Promise.all(aUpdatePromises)

                .then(function () {

                    sap.ui.core.BusyIndicator.hide();

                    MessageBox.success("Selected rows updated successfully");

                })

                .catch(function (err) {

                    sap.ui.core.BusyIndicator.hide();

                    console.error(err);

                    MessageBox.error("Update failed");

                });

        },

        onGopress: function () {

    var oTable = this.byId("idtable");

    var sTitle = this.byId("title").getValue();
    var sAuthor = this.byId("author").getValue();
    var sPrice = this.byId("price").getValue();
    var sStock = this.byId("stock").getValue();
    var sLocation = this.byId("location").getValue();
    var sGenre = this.byId("genre").getValue();

    var aFilters = [];

    // Add filters only if value exists

    if (sTitle) {
        aFilters.push(
            new Filter("title", FilterOperator.Contains, sTitle)
        );
    }

    if (sAuthor) {
        aFilters.push(
            new Filter("author", FilterOperator.Contains, sAuthor)
        );
    }

    if (sPrice) {
        aFilters.push(
            new Filter("price", FilterOperator.EQ, sPrice)
        );
    }

    if (sStock) {
        aFilters.push(
            new Filter("stock", FilterOperator.EQ, sStock)
        );
    }

    if (sLocation) {
        aFilters.push(
            new Filter("location", FilterOperator.Contains, sLocation)
        );
    }

    if (sGenre) {
        aFilters.push(
            new Filter("genre", FilterOperator.Contains, sGenre)
        );
    }

    // Get table binding
    var oBinding = oTable.getBinding("rows");

    // If no filters → show all rows
    if (aFilters.length === 0) {
        oBinding.filter([]);
    } else {
        oBinding.filter(aFilters);
    }
}

    });
});