import Box from "@ui/Box/Box";
import { Button } from "@ui/Button/Button";
import Checkbox from "@ui/Checkbox/Checkbox";
import { GroupBox } from "@ui/Group/Group.styles";
import Popover from "@ui/Popover";
import { StyledClose } from "@ui/Popover/Popover.styles";
import ChevronDoubleRight from "@App/icons/ChevronDoubleRight";
import Cross from "@App/icons/Cross";
import Dash from "@App/icons/Dash";
import PlusIcon from "@App/icons/PlusIcon";
import style from "../SchemeList.module.scss";
import { useState } from "react";

const OpenMoreFilters = ({
  children,
  triggerAction,
  closeIcon,
  ...props
}: any) => {
  return (
    <Popover>
      {/* @ts-ignore */}
      <Popover.Trigger asChild>
        <span>
          {/* <ChevronDoubleRight color="gray">dddd</ChevronDoubleRight> */}
          {triggerAction}
        </span>
        {/* @ts-ignore */}
      </Popover.Trigger>
      {/* @ts-ignore */}
      <Popover.Content className="PopoverContent" sideOffset={0} side="bottom">
        {children}
        {/* @ts-ignore */}
        <Popover.Close asChild>
          {closeIcon && (
            <StyledClose aria-label="Close">
              <Cross />
            </StyledClose>
          )}

          {/* @ts-ignore */}
        </Popover.Close>

        {/* @ts-ignore */}
      </Popover.Content>
    </Popover>
  );
};

export default OpenMoreFilters;
