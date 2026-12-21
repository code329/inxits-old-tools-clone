import React from "react";
import { StyledPagination } from "../DataGrid.styles";
import { ArrowLeftIcon, ArrowRightIcon } from "../icons";

type props = {
  totalCount: number;
  limit: number;
  onPageChange: (page: any) => void;
  page: number
};

function Pagination({ totalCount, limit, onPageChange, page }: props) {
  console.log(page, 'asdfklhsdklfgk')
  return (
    <StyledPagination
      previousLabel={<ArrowLeftIcon />}
      nextLabel={<ArrowRightIcon />}
      breakLabel={"..."}
      breakClassName={"break-me"}
      pageCount={Math.ceil(totalCount / limit)}
      marginPagesDisplayed={1}
      pageRangeDisplayed={1}
      onPageChange={onPageChange}
      forcePage={page-1}
      activeClassName={"activeClass"}
      className="active"
    />
  );
}

export default Pagination;
