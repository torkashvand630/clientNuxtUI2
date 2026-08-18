<template>



<!--       <div v-if="useJoinStore().connectionState.wsConnected">-->
        <div style="flex-grow: 1 !important;"></div>
        <Button  v-if="  us.perm.board"
                 text severity="secondary" size="small"
                 :disabled="!us.perm.board || wbStore.tmpDisable || wbStore.pageSelected < 2"
                 @click="wbService.prevPage()"
                 icon="pi pi-chevron-left"
                 class="!w-7 wPageNave"/>

        <Select size="small" v-model="wbStore.pageSelected" :options="wbStore.getPageList"
                class="style-control"
                :disabled="!us.perm.board || wbStore.tmpDisable"   placeholder="codecOption"
                @update:model-value="pageSelect()"
        />

        <Button  v-if="us.perm.board"
                 text severity="secondary" size="small"
                 :disabled="!us.perm.board || wbStore.tmpDisable ||  (wbStore.pageSelected >= wbStore.activeFile.pageCount)"
                 @click="wbService.nextPage()"
                 icon="pi pi-chevron-right "
                 class="!w-7 wPageNave"/>

        <Button   v-if="us.perm.board && !wbStore.loadError" :disabled="wbStore.tmpDisable"
                  v-tooltip.bottom="{ value: t('edit') }"
                  text :severity="wbStore.manualEdit ? '' : 'secondary'" size="small"
                  icon="pi pi-pencil" @click="manualEditClick"
                  class="!w-7"/>



        <Button  v-if="us.perm.board " size="small"
                 v-tooltip.bottom="{ value: t('file_management') }"
                 text severity="secondary"
                 icon="pi pi-upload"   @click="fileIconClick" />


<!--         <ConfirmPopup></ConfirmPopup>-->
<!--         <Button v-if="us.perm.board  " @click="resetConfirm($event)"   size="small"-->
<!--                 v-tooltip.bottom="{ value: t('resetThisPage') }"-->
<!--                 text severity="secondary"-->
<!--                 :disabled="wbStore.tmpDisable"-->
<!--                 icon="pi pi-trash" ></Button>-->

<!--       </div>-->
<!--      <div style="flex-grow: 1 !important;"></div>-->

<!--      <wb-action-menu />-->
      <Button  text  severity="secondary" v-tooltip.bottom="{ value: t('full_screen') }"
               size="small" style="  padding: 5px"
               @click="fullscreen.toggle('PwbBox')" >

        <icon-max size="10" />
      </Button>


</template>

<script setup lang="ts">
import {useJoinStore} from "src/room/join/joinStore.ts";
import {useSimpleWbStore} from "src/room/simpleWb/simpleWbStore.ts";
import {useSettingsStore} from "src/room/settings/settingsStore.ts";
import {useUsersStore} from "src/room/users/usersStore.ts";
import {useLocalStore} from "src/stores/localStore.ts";
// import pwaService from "src/room/whiteboard/pwaService.ts";
// import manager from "src/room/whiteboard/manager.ts";
import {useFileStore} from "src/room/file/fileStore.ts";
import {CloudUploadIcon} from "@hugeicons/core-free-icons";
import {HugeiconsIcon} from "@hugeicons/vue";
import fullscreen from "src/room/component/fullScreen/fullscreen.ts";
import IconMax from "src/assets/icon/iconMax.vue";
import { useConfirm } from "primevue/useconfirm";
import { useToast } from "primevue/usetoast";
//import hhh from "zzzzz/blocksuite/helper/hhh.ts";
import WbActionMenu from "src/room/simpleWb/wbActionMenu.vue";
import {wbService} from "@/room/simpleWb/wbService.ts";

const confirm = useConfirm();
const toast = useToast();
const t = useLocalStore().get;
const wbStore = useSimpleWbStore();
const settingStore = useSettingsStore();
const us=useUsersStore();

function manualEditClick() {
  if(wbStore.tmpDisable) {
    return
  }
  wbService.onEditBtnClick()
  // wbStore.visibleReadOnlyBiSizeMessage=true;
  // wbStore.manualEdit = !wbStore.manualEdit;
  // wbService.setReadOnly();
  //manager.setReadOnly();
}
let fileIconClick = function () {
  useFileStore().tab.value = 'list';
  settingStore.activeTab = 'file';
  settingStore.rDrawer = true;
  settingStore.title = t('file_management');
};

const pageSelect = function () {
  let p = wbStore.pageSelected;
  console.log(p);
  wbService.goToPage(p);
  //console.log(optionsModel.value)
  // fileService.sendSelectFilePage(wboard.fileID, parseInt(wbStore.pageSelected) - 1, 'pageSelect')
};
const resetConfirm = (event:Event) => {
  console.log("reset confirm event", event);
  confirm.require({
    target: event.currentTarget,
    message: t('AreYouSure'),
    icon: 'pi pi-info-circle',
    rejectProps: {
      label: t('cancel'),
      severity: 'secondary',
      outlined: true
    },
    acceptProps: {
      label: t('resetThisPage'),
      severity: 'danger'
    },
    accept: () => {
      //pwaService.sendResetPage()
    },
    reject: () => {

    }
  });
};

</script>



<style scoped>
[dir='rtl'] .wPageNave {
  rotate: 180deg;
}
.wbToolbar {
  padding: 0 4px;
  display: flex;
  align-content: center;
  justify-content: center;
  align-items: center;
  width: 100%;
}

</style>
