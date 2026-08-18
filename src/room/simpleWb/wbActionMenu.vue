<script setup >

import {ref} from "vue";
import {useLocalStore} from "src/stores/localStore.ts";
import {useSimpleWbStore} from "src/room/simpleWb/simpleWbStore.ts";
//import hhh from "zzzzz/blocksuite/helper/hhh.ts";
//import manager from "src/room/whiteboard/manager.ts";
import fullscreen from "src/room/component/fullScreen/fullscreen.ts";
import IconMax from "src/assets/icon/iconMax.vue";
import {useUsersStore} from "src/room/users/usersStore.ts";
import wbViewport from "src/room/wbBridge/wbViewport.js";

const us=useUsersStore();
const t = useLocalStore().get;
const wbStore = useSimpleWbStore();


const menu = ref();
const toggle = (event) => {
  if(wbStore.tmpDisable) return;
  console.log(event);
  menu.value.toggle(event);
};

function syncOtherViewportWithMe() {
 // wbStore.syncOtherViewportWithMe = !wbStore.syncOtherViewportWithMe;
  if(!wbStore.syncOtherViewportWithMe){
    wbViewport.forceSendViewport()
  }
}
async function syncMyViewportWithEditor() {
  console.log("syncMyViewportWithEditor");

  //manager.setViewport(1);
}

</script>

<template>

  <Button text  severity="secondary" rounded icon="pi pi-ellipsis-v" @click="toggle" aria-haspopup="true"
          aria-controls="overlay_menu_wb"/>
  <Menu v-if="!wbStore.tmpDisable " ref="menu" id="overlay_menu_wb"   :popup="true" style="margin-top: .2rem" >
    <template #start>
      <div style="padding: 4px;margin-bottom: 0" class="!mb-0">
        <div  class="actionPanel" style="margin-bottom: 10px">
          <div v-if="!wbStore.loadError && !wbStore.tmpDisable"   style="padding: 10px;display: flex;align-items: center ; gap: 7px ">
            <ToggleSwitch v-model="wbStore.syncMyViewportWithEditor" inputId="reverseLayout"  style="font-size: 10px"
                          @click="syncMyViewportWithEditor"   />
            <label for="reverseLayout"> {{ t('syncMyViewportWithEditor') }} </label>

          </div>
          <div v-if="us.perm.board && !wbStore.loadError && !wbStore.tmpDisable"   style="padding: 10px;display: flex;align-items: center ; gap: 7px ">
            <ToggleSwitch v-model="wbStore.syncOtherViewportWithMe" inputId="reverseLayout"  style="font-size: 10px"
                          @click="syncOtherViewportWithMe"   />
            <label for="reverseLayout"> {{ t('syncOtherViewportWithMe') }} </label>

          </div>
        </div>
<!--        <Button  @click="manager.exportPng()"   size="small"-->
<!--                   :label="t('exportPng')"-->
<!--                 severity="secondary"  fluid aised-->
<!--                :disabled="wbStore.tmpDisable || wbStore.tmpDisableExportPng"-->
<!--                icon="pi pi-download" >-->
<!--        </Button>-->
      </div>
    </template>
  </Menu>
</template>

<style scoped>

</style>