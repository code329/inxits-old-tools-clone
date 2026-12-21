import { getCategoryList } from "@App/api/scheme";
import Box from "@ui/Box/Box";
import { useEffect, useState } from "react";
import { HiOutlineCheckCircle } from "react-icons/hi";
import style from "../PortfolioOverlapModule/PortfolioOverlap.module.scss";
import {
    IconButton
} from "../../ui/ModalDialog/ModalDialog.styles";
import Cross from "@App/icons/Cross";

const PortFolioFilter = (propData: any) => {
    let [categoryData, setCategoryData] = useState<any>([]);
    let [subCategoryData, setSubCategoryData] = useState<any>([]);
    let [selectCategory, setSelectCategory] = useState(null);
    let [selectSubCategory, setSelectSubCategory] = useState<any>([]);
    let filter = propData?.selectFilter || {}
    var index: number

    useEffect(() => {
        getCategoryLists();
    }, []);

    const toggelFilter = () => {
        propData?.setfilterHideShow(false);
    };

    const resetFilter = () => {
        // propData?.setPayload({ "sort": { "name": "ASC" }, selectCategory: categoryData[0].ID, selectSubCategory: [categoryData[0].scheme_subcategories[0]?.id] });

        index = categoryData.findIndex(function (Category: any) {
            return Category.Name == "Equity"
        });
        propData?.setPayload({ "sort": { "name": "ASC" }, selectCategory: categoryData[index].ID });

        propData?.resetSelection()

        propData?.setfilterHideShow(false);
    }

    const applyFilter = () => {
        propData?.setPayload({ "sort": { "name": "ASC" }, selectCategory: selectCategory, selectSubCategory: selectSubCategory });
        propData?.resetSelection();
        propData?.setfilterHideShow(false);
    }

    const getCategoryLists = async () => {
        try {
            const data = await getCategoryList();

            if (data?.data) {
                let allowedSubcategories: any = {
                    Hybrid: ["Aggressive ", "Multi Asset Allocation", "Balanced Advantage"],
                    Others: ["ETF", "Solutions - Retirement Equity", "Solutions - Children Equity"]
                };
                const filtered = data?.data?.data
                    .map((category: any) => {
                        if (category.Name === "Equity") {
                            return category; // Keep all subcategories
                        }

                        if (allowedSubcategories[category.Name]) {
                            const allowedNames = allowedSubcategories[category.Name];
                            const filteredSubcategories = category.scheme_subcategories.filter((sub: any) =>
                                allowedNames.includes(sub.Name)
                            );

                            return {
                                ...category,
                                scheme_subcategories: filteredSubcategories
                            };
                        }

                        return null;
                    })
                    .filter(Boolean)
                    .filter((cat: any) => cat.scheme_subcategories.length > 0);

                setCategoryData(filtered)
                index = filtered.findIndex(function (Category: any) {
                    return Category.Name == "Equity"
                });
                setSelectCategory(filtered[index].ID)//Equity
                setSubCategoryData(filtered[index].scheme_subcategories)//Sub Categories of Equity

                // index = data?.data?.data[0].scheme_subcategories.findIndex(function (subCategory: any) {
                //     return subCategory.Name == "Large Cap"
                // });

                if (filter) {
                    const findSubcategory = filtered.find((item: any) => {
                        return item.ID == filter?.selectCategory
                    })

                    let subCategories = [];

                    if (findSubcategory) {
                        setSubCategoryData(findSubcategory?.scheme_subcategories)
                    } else {
                        setSubCategoryData(filtered[0]?.scheme_subcategories)
                    }
                    if (filter?.selectCategory) {

                        setSelectCategory(filter?.selectCategory)
                    }

                    if (filter?.selectSubCategory && filter?.selectSubCategory.length > 0)
                        setSelectSubCategory([...filter?.selectSubCategory])
                    else if (findSubcategory) {
                        subCategories = findSubcategory?.scheme_subcategories?.map((subCategory: any) => subCategory?.id);

                        setSelectSubCategory(subCategories)//set subcategory ids.
                    }
                    else {
                        subCategories = filtered[0]?.scheme_subcategories?.map((subCategory: any) => subCategory?.id);

                        setSelectSubCategory(subCategories)//set subcategory ids.
                    }
                }
            }
        } catch (error) {
        }
    };
    const onChangeCategory = (category: any) => {
        setSelectCategory(category.ID)
        setSubCategoryData(category?.scheme_subcategories)
    }



    const onChangeSubCategory = (event: any, id: number, i: number) => {
        setSubCategoryData([...subCategoryData])
        if (event.target.checked) {
            selectSubCategory.push(id)
        } else {
            let indexToRemove = selectSubCategory.indexOf(id);
            if (indexToRemove >= -1) {
                selectSubCategory.splice(indexToRemove, 1)
            }
        }
        const aaray = subCategoryData.map((item: any) => {
            return item.id
        })
        selectSubCategory = selectSubCategory.filter((num: any) => aaray.includes(num));
        setSelectSubCategory([...selectSubCategory])
    }




    return (
        <>
            <Box className="position-relative">
                <Box className={`${style.filterCardTab}`}>
                    <Box className={`row ${style.filterTab}`}>
                        <Box className="col col-12 col-sm-12 px-4">
                            <Box className="d-flex justify-content-between">
                                <Box className="text-left">
                                    <p className={style.filterHeaderTitle}>Asset Class</p>
                                </Box>
                                <Box className="py-2">
                                    <button
                                        className={`btn p-1`} onClick={() => {
                                            toggelFilter();
                                        }}>
                                        <Box
                                            className={`px-3 my-auto text-white ${style.dialogButtonHeading}`}>
                                            <IconButton aria-label="Close">
                                                <Cross color="white" />
                                            </IconButton>
                                        </Box>
                                    </button>
                                </Box>
                            </Box>
                            <Box className="d-flex gap-2 py-2">
                                {
                                    categoryData?.map((category: any, i: number) => {
                                        return (
                                            <Box>
                                                <input
                                                    type="radio"
                                                    className="btn-check"
                                                    name='radio'
                                                    id={`radio-id-${i}`}
                                                    value={category?.ID}
                                                    checked={selectCategory == category?.ID}
                                                    onChange={(e) => {
                                                        onChangeCategory(category)
                                                    }}
                                                />
                                                <label htmlFor={`radio-id-${i}`}
                                                    className={`${style["btn-light"]} btn`}>
                                                    {category?.Name}
                                                </label>
                                            </Box>
                                        )
                                    })
                                }
                            </Box>
                            <Box
                                className={`d-flex flex-wrap ${style.bb} pb-3`}>
                                {
                                    subCategoryData.map((subCategory: any, i: number) => {
                                        return (
                                            <Box
                                                className={`${style.checkboxGroup}`}>
                                                <input
                                                    type="checkbox"
                                                    className="btn-check"
                                                    id={`btn-check-${i}`}
                                                    checked={selectSubCategory.includes(subCategory.id) ? true : false}
                                                    onChange={(e) => {
                                                        onChangeSubCategory(e, subCategory.id, i)
                                                    }}
                                                />
                                                <label htmlFor={`btn-check-${i}`}>
                                                    <HiOutlineCheckCircle
                                                        className={`${selectSubCategory.includes(subCategory.id) ? style.iconColorGreen : style.iconColorGray}`}
                                                    />
                                                    {subCategory?.Name}
                                                </label>
                                            </Box>
                                        )
                                    })
                                }
                            </Box>
                        </Box>
                        <Box className="col col-12 px-4">
                            <Box className="row row-cols-4- align-items-center">

                                <Box className="col">
                                    <Box className="row justify-content-end px-2 py-2">
                                        <Box className="col-auto">
                                            <button
                                                className={`${style.dialogButtons} p-1`} onClick={resetFilter}>
                                                <Box
                                                    className={`px-3 my-auto ${style.dialogButtonHeading}`} >
                                                    Reset All
                                                </Box>
                                            </button>
                                        </Box>
                                        <Box className="col-auto align-items-start">
                                            <button
                                                className={`${style.dialogButtons} p-1`} onClick={applyFilter}>
                                                <Box
                                                    className={`px-3 my-auto ${style.dialogButtonHeading}`}>
                                                    Apply
                                                </Box>
                                            </button>
                                        </Box>
                                    </Box>
                                </Box>
                            </Box>
                        </Box>
                    </Box>
                </Box>
            </Box>
        </>
    );
};

export default PortFolioFilter;
