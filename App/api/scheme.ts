import api from "@App/utils/api";
import { decryptDataResponse } from "@App/utils/helpers";

// Fetches the explore schemes list using query payload parameters.
// Payload is serialized and appended to the GET request URL.
export const getSchemelist = async (payload: any) => {
    payload = JSON.stringify(payload);
    let responseObj = await api.get(`/schemes/get-explore-schemes?data=${payload}`);

    if (responseObj) {
        let data = await decryptDataResponse(responseObj?.data);
        return { data };
    } else {
        return responseObj;
    }
};

// Retrieves the peer comparison list for a scheme search.
// Uses serialized payload data in a GET request.
export const getPeerComparisonList = async (payload: any) => {
    payload = JSON.stringify(payload);
    let responseObj = await api.get(`/schemes/get-peer-comparison-list?data=${payload}`);

    if (responseObj) {
        let data = await decryptDataResponse(responseObj?.data);
        return { data };
    } else {
        return responseObj;
    }
};

// Retrieves peer comparison details specifically for fund card display.
// Uses serialized payload data in a GET request.
export const getPeerComparisonForFundCardList = async (payload: any) => {
    payload = JSON.stringify(payload);
    let responseObj = await api.get(`/schemes/get-peer-comparison-for-fund-card-list?data=${payload}`);

    if (responseObj) {
        let data = await decryptDataResponse(responseObj?.data);
        return { data };
    } else {
        return responseObj;
    }
};

// Fetches the fund picker scheme list based on the provided filter payload.
// Serializes payload for GET request parameter passing.
export const getFundPickerList = async (payload: any) => {
    payload = JSON.stringify(payload);
    let responseObj = await api.get(`/schemes/get-FundPicker-schemes?data=${payload}`);

    if (responseObj) {
        let data = await decryptDataResponse(responseObj?.data);
        return { data };
    } else {
        return responseObj;
    }
};

// Exports fund picker schemes using the provided payload filter.
export const getFundPickerSchemesExport = async (payload: any) => {
    payload = JSON.stringify(payload);
    let responseObj = await api.get(`/schemes/get-FundPicker-schemes-export?data=${payload}`);

    if (responseObj) {
        let data = await decryptDataResponse(responseObj?.data);
        return { data };
    } else {
        return responseObj;
    }
};

// Retrieves sub-category metadata by its ID.
export const getSubCategoryList = async (id: any) => {
    let responseObj = await api.get(`/schemes/get-subCategory-Id?Id=${id}`);

    if (responseObj) {
        let data = await decryptDataResponse(responseObj?.data);
        return { data };
    } else {
        return responseObj;
    }
};

// Retrieves full scheme details by scheme ID.
export const getSchemeDetailsById = async (id: any) => {
    let responseObj = await api.get(`/schemes/get-schemeDetails-ById?Id=${id}`);

    if (responseObj) {
        let data = await decryptDataResponse(responseObj?.data);
        return { data };
    } else {
        return responseObj;
    }
};

// Retrieves categories along with their subcategories.
export const getCategoryList = async () => {
    let responseObj = await api.get(`/schemes/get-category-with-subCategory`);

    if (responseObj) {
        let data = await decryptDataResponse(responseObj?.data);
        return { data };
    } else {
        return responseObj;
    }
};

// Retrieves the available scheme nature list.
export const getNatureList = async () => {
    let responseObj = await api.get(`/schemes/get-nature-list`);

    if (responseObj) {
        let data = await decryptDataResponse(responseObj?.data);
        return { data };
    } else {
        return responseObj;
    }
};

// Retrieves the total count of schemes available.
export const getTotalCountSchemes = async () => {
    let responseObj = await api.get(`/schemes/get-count-schemes`);

    if (responseObj) {
        let data = await decryptDataResponse(responseObj?.data);
        return { data };
    } else {
        return responseObj;
    }
};

// Retrieves the list of available AMCs.
export const getAMCList = async () => {
    let responseObj = await api.get(`/schemes/get-AMC`);

    if (responseObj) {
        let data = await decryptDataResponse(responseObj?.data);
        return { data };
    } else {
        return responseObj;
    }
};

// Retrieves risk profile questions and answer types.
// This endpoint returns raw data without an extra decryption wrapper.
export const getQuestionsAndTypes = async () => {
    let responseObj = await api.get(`risk-profile/get-risk-profile-result`);
    return responseObj.data;
};

// Creates a new risk profile question and answer entry.
export const createQuestion = async (questionData: any) => {
    try {
        const response = await api.post(
            "/risk-profile/add-question-answer",
            questionData
        );
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        console.error("Error creating question:", error);
        throw error;
    }
};

// Retrieves benchmark graph details for a scheme.
export const getSchemeGraphData = async (filter: any) => {
    try {
        const response = await api.post(
            "/schemes/get-scheme-benchmark-graph-detail",
            filter
        );
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        throw error;
    }
};

// Retrieves NAV graph details for a scheme.
export const getSchemeGraphNavData = async (filter: any) => {
    try {
        const response = await api.post(
            "/schemes/get-scheme-nav-graph-detail",
            filter
        );
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        throw error;
    }
};

// Retrieves return comparison graph details for a scheme.
export const getSchemeGraphDataReturnComparison = async (filter: any) => {
    try {
        const response = await api.post(
            "/schemes/get-scheme-graph-detail",
            filter
        );
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        throw error;
    }
};

// Retrieves factor profile data for a scheme.
export const getFactorProfileData = async (filter: any) => {
    try {
        const response = await api.post(
            "/schemes/get-Factor-Profile-Data",
            filter
        );
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        throw error;
    }
};

// Retrieves monthly rolling alpha graph data.
export const getGraphRollingAlphaMonthlyData = async (filter: any) => {
    try {
        const response = await api.post(
            "/schemes/get-Graph-Rolling-Alpha-Monthly-Data",
            filter
        );
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        throw error;
    }
};

// Retrieves quarterly rolling alpha graph data.
export const getGraphRollingAlphaQuarterlyData = async (filter: any) => {
    try {
        const response = await api.post(
            "/schemes/get-Graph-Rolling-Alpha-Quarterly-Data",
            filter
        );
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        throw error;
    }
};

// Retrieves half-yearly rolling alpha graph data.
export const getGraphRollingAlphaHalfYearlyData = async (filter: any) => {
    try {
        const response = await api.post(
            "/schemes/get-Graph-Rolling-Alpha-HalfYearly-Data",
            filter
        );
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        throw error;
    }
};

// Retrieves yearly rolling alpha graph data.
export const getGraphRollingAlphaYearlyData = async (filter: any) => {
    try {
        const response = await api.post(
            "/schemes/get-Graph-Rolling-Alpha-Yearly-Data",
            filter
        );
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        throw error;
    }
};

// Retrieves scheme capital inflow data.
export const getSchemeCapitalInflow = async (filter: any) => {
    try {
        const response = await api.post(
            "/schemes/get-scheme-capital-inflow",
            filter
        );
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        throw error;
    }
};

// Retrieves equity and debt allocation data for a scheme.
export const getEquityDebtAllocation = async (filter: any) => {
    try {
        const response = await api.post(
            "/schemes/get-Equity-Debt-Allocation",
            filter
        );
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        throw error;
    }
};

// Retrieves detailed scheme information by passing additional parameters.
export const getSchemeDetailData = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-scheme-detail`, params);
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        throw error;
    }
};

// Retrieves AMC dashboard metrics for the provided body payload.
export const amcDashboard = async (body: any) => {
    try {
        const response = await api.post(`/schemes/amc-dashboard`, body);
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        throw error;
    }
};

// Retrieves minimum and maximum return values for the provided scheme filter.
export const getMinMaxReturnData = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-min-max-return`, params);
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        throw error;
    }
};

// Retrieves overview tab data for the fund card view.
export const getOverviewDataAll = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-overview-data-all`, params);
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        throw error;
    }
};

// Retrieves portfolio data for the fund card view.
export const getPortfolioDataAll = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-portfolio-data-all`, params);
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        throw error;
    }
};

// Retrieves equity holding information for a portfolio.
export const getPortfolioHoldingEquityData = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-portfolio-holding-equity`, params);
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        throw error;
    }
};

// Retrieves analysis tab data for the fund card view.
export const getAnalysisDataAll = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-analysis-data-all`, params);
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        throw error;
    }
};

// Retrieves top 10 holdings data for a scheme.
export const top10HoldingsData = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-top-10-holdings`, params);
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        throw error;
    }
};

// Retrieves the latest NAV for the scheme.
export const getCurrentSchemeNav = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-latest-nav`, params);
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        throw error;
    }
};

// Retrieves the manager details for a given scheme.
export const getManagersById = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-managers-by-scheme`, params);
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        throw error;
    }
};

// Retrieves inception age data for a scheme.
export const getSchemeAgeData = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-inception-age-data`, params);
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        throw error;
    }
};

// Retrieves portfolio overlap details for the provided payload.
export const getPortfolioOverlap = async (payload: any) => {
    let responseObj = await api.post(`/schemes/get-portfolio-overlap`, payload);

    if (responseObj) {
        let data = await decryptDataResponse(responseObj?.data);
        return { data };
    } else {
        return responseObj;
    }
};

// Retrieves asset pop-up data for a scheme.
export const getSchemeAssetsData = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-assets-popUp-data`, params);
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        throw error;
    }
};

// Retrieves the trailing returns chart for a scheme.
export const getTrailingReturnChart = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-trailing-return-chart`, params);
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        throw error;
    }
};

// Retrieves alpha, beta, and Sharpe ratio data for a scheme.
export const getAlphaBetaSharpeRatio = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-alpha-beta-sharpe-data`, params);
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        throw error;
    }
};

// Retrieves holdings for the last three months.
export const getHoldingLastThreeMonth = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-HoldingLast-ThreeMonth`, params);
        if (response) {
            let data = await decryptDataResponse(response?.data);
            return { data };
        } else {
            return response;
        }
    } catch (error) {
        throw error;
    }
};

// Retrieves the sector allocation for a scheme.
export const getSectorAllocation = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-sector-allocation`, params);
        if (response) {
            let data = await decryptDataResponse(response?.data);
            return { data };
        } else {
            return response;
        }
    } catch (error) {
        throw error;
    }
};

// Retrieves risk-adjusted performance data list for a scheme.
export const getRiskAdjustedPerformanceDataList = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-Risk-Adjusted-Performance-Data-List`, params);
        if (response) {
            let data = await decryptDataResponse(response?.data);
            return { data };
        } else {
            return response;
        }
    } catch (error) {
        throw error;
    }
};

// Retrieves risk-adjusted performance analytics data.
export const getRiskAdjustedPerformanceDataListAnalytics = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-Risk-Adjusted-Performance-Data-List-Analytics`, params);
        if (response) {
            let data = await decryptDataResponse(response?.data);
            return { data };
        } else {
            return response;
        }
    } catch (error) {
        throw error;
    }
};

// Retrieves holding classification data for a scheme.
export const getHoldingClassificationList = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-Holding-Classification-List`, params);
        if (response) {
            let data = await decryptDataResponse(response?.data);
            return { data };
        } else {
            return response;
        }
    } catch (error) {
        throw error;
    }
};

// Retrieves equity allocation breakdown for a scheme.
export const getEquityAllocationList = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-Equity-Allocation-List`, params);
        if (response) {
            let data = await decryptDataResponse(response?.data);
            return { data };
        } else {
            return response;
        }
    } catch (error) {
        throw error;
    }
};

// Retrieves debt allocation breakdown for a scheme.
export const getDebtAllocationList = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-Debt-Allocation-List`, params);
        if (response) {
            let data = await decryptDataResponse(response?.data);
            return { data };
        } else {
            return response;
        }
    } catch (error) {
        throw error;
    }
};

// Retrieves SIP comparison data for a scheme.
export const getSIPComparision = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-SIP-comparision-List`, params);
        if (response) {
            let data = await decryptDataResponse(response?.data);
            return { data };
        } else {
            return response;
        }
    } catch (error) {
        throw error;
    }
};

// Retrieves SIP instance data for a scheme.
export const getSIPInstanceData = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-SIP-instance-data`, params);
        if (response) {
            let data = await decryptDataResponse(response?.data);
            return { data };
        } else {
            return response;
        }
    } catch (error) {
        throw error;
    }
};

// Retrieves SWP comparison data for a scheme.
export const getSWPComparision = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-SWP-comparision-List`, params);
        if (response) {
            let data = await decryptDataResponse(response?.data);
            return { data };
        } else {
            return response;
        }
    } catch (error) {
        throw error;
    }
};

// Retrieves rolling comparison data for a scheme.
export const getRollingComparision = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-Rolling-comparision-List`, params);
        if (response) {
            let data = await decryptDataResponse(response?.data);
            return { data };
        } else {
            return response;
        }
    } catch (error) {
        throw error;
    }
};

// Retrieves a list of all schemes.
export const getAllSchemeslist = async () => {
    let responseObj = await api.get(`/schemes/get-all-schemes-list`);

    if (responseObj) {
        let data = await decryptDataResponse(responseObj?.data);
        return { data };
    } else {
        return responseObj;
    }
};

// Retrieves the list of sectors used by schemes.
export const getSectorslist = async () => {
    let responseObj = await api.get(`/schemes/get-sectors-list`);

    if (responseObj) {
        let data = await decryptDataResponse(responseObj?.data);
        return { data };
    } else {
        return responseObj;
    }
};

// Retrieves the list of stocks used by schemes.
export const getStockslist = async () => {
    let responseObj = await api.get(`/schemes/get-stocks-list`);

    if (responseObj) {
        let data = await decryptDataResponse(responseObj?.data);
        return { data };
    } else {
        return responseObj;
    }
};

// Retrieves sectors included in a scheme list.
export const getSectorsInSchemeslist = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-sectors-in-schemes-list`, params);
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        console.error("Error creating question:", error);
        throw error;
    }
};

// Retrieves annual period return chart data.
export const getAnnualPeriodReturns = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-period-return-annual-chart`, params);
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        throw error;
    }
};

// Retrieves list of scheme holdings in a given sector.
export const getSchemesHoldingInSectorAPI = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-schemes-holding-in-sector-list`, params);
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        console.error("Error creating question:", error);
        throw error;
    }
};

// Retrieves schemes managed by a particular fund manager.
export const getSchemesManagedByFundManagerAPI = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-Schemes-Managed-By-FundManager-list`, params);
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        console.error("Error creating question:", error);
        throw error;
    }
};

// Retrieves scheme holdings in specific stocks.
export const getSchemesHoldingInStocksAPI = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-schemes-holding-in-stocks-list`, params);
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        console.error("Error creating question:", error);
        throw error;
    }
};

// Retrieves quarterly period return chart data.
export const getQuarterPeriodReturns = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-period-return-quarter-chart`, params);
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        throw error;
    }
};

// Retrieves monthly period return chart data.
export const getMonthPeriodReturns = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-period-return-month-chart`, params);
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        throw error;
    }
};

// Retrieves stock holdings list for funds.
export const getStocksInFundlist = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-stocks-in-funds-list`, params);
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        console.error("Error creating question:", error);
        throw error;
    }
};

// Retrieves analysis chart data for a scheme.
export const getAnalysisChart = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-analysis-chart`, params);
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        console.error("Error creating question:", error);
        throw error;
    }
};

// Retrieves high-risk chart data for a scheme.
export const getHighRiskChart = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-high-risk-chart`, params);
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        console.error("Error creating question:", error);
        throw error;
    }
};

// Retrieves high-risk chart data segmented by category.
export const getHighRiskChartWithCat = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-high-risk-chart-with-cat`, params);
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        console.error("Error creating question:", error);
        throw error;
    }
};

// Retrieves the list of fund managers.
export const getFundManagerslist = async () => {
    let responseObj = await api.get(`/schemes/get-Fund-Managers-list`);

    if (responseObj) {
        let data = await decryptDataResponse(responseObj?.data);
        return { data };
    } else {
        return responseObj;
    }
};

// Retrieves detailed data for a specific fund manager.
export const getFundManagerDatalist = async (params: any) => {
    try {
        const response = await api.post(`/schemes/get-Fund-Manager-data`, params);
        let data = await decryptDataResponse(response?.data);
        return { data };
    } catch (error) {
        console.error("Error creating question:", error);
        throw error;
    }
};