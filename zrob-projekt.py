# Tworzy OstatniOgien.xcodeproj, żeby nie trzeba było Maca ani Xcode do zmian w projekcie.
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
i=lambda n:'0F1A%020X'%n
def lista(d):return'{'+''.join(f'{k} = {v};'for k,v in d.items())+'}'
O={}
WSP=dict(ALWAYS_SEARCH_USER_PATHS='NO',CLANG_ENABLE_MODULES='YES',CLANG_ENABLE_OBJC_ARC='YES',SDKROOT='iphoneos',IPHONEOS_DEPLOYMENT_TARGET='16.0',TARGETED_DEVICE_FAMILY='"1,2"',SWIFT_VERSION='5.0',CODE_SIGN_STYLE='Automatic',MARKETING_VERSION='1.0',CURRENT_PROJECT_VERSION='1',GENERATE_INFOPLIST_FILE='YES',ENABLE_USER_SCRIPT_SANDBOXING='YES')
def konf(a,b,c,d,r):
    O[i(a)]=lista(dict(isa='XCConfigurationList',buildConfigurations=f'({i(b)},{i(c)},)',defaultConfigurationIsVisible=0,defaultConfigurationName='Release'))
    O[i(b)]=lista(dict(isa='XCBuildConfiguration',name='Debug',buildSettings=lista({**d,**r})));O[i(c)]=lista(dict(isa='XCBuildConfiguration',name='Release',buildSettings=lista(d)))
O[i(1)]=lista(dict(isa='PBXProject',attributes='{BuildIndependentTargetsInParallel = 1;LastUpgradeCheck = 2600;TargetAttributes = {%s = {TestTargetID = %s;};};}'%(i(11),i(10)),buildConfigurationList=i(20),compatibilityVersion='"Xcode 16.0"',developmentRegion='en',hasScannedForEncodings=0,knownRegions='(en,Base,pl,de,fr,es,pt,it,tr,)',mainGroup=i(2),productRefGroup=i(3),projectDirPath='""',projectRoot='""',targets=f'({i(10)},{i(11)},)'))
O[i(2)]=lista(dict(isa='PBXGroup',children=f'({i(4)},{i(5)},{i(6)},{i(7)},{i(3)},)',sourceTree='"<group>"'))
O[i(3)]=lista(dict(isa='PBXGroup',children=f'({i(8)},{i(9)},)',name='Products',sourceTree='"<group>"'))
for n,p in((4,'App'),(5,'Proby')):O[i(n)]=lista(dict(isa='PBXFileSystemSynchronizedRootGroup',path=p,sourceTree='"<group>"'))
O[i(6)]=lista(dict(isa='PBXFileReference',lastKnownFileType='folder',path='gra',sourceTree='"<group>"'))
O[i(7)]=lista(dict(isa='PBXFileReference',lastKnownFileType='text.plist.xml',path='Info.plist',sourceTree='"<group>"'))
O[i(8)]=lista(dict(isa='PBXFileReference',explicitFileType='wrapper.application',includeInIndex=0,path='OstatniOgien.app',sourceTree='BUILT_PRODUCTS_DIR'))
O[i(9)]=lista(dict(isa='PBXFileReference',explicitFileType='wrapper.cfbundle',includeInIndex=0,path='Proby.xctest',sourceTree='BUILT_PRODUCTS_DIR'))
O[i(12)]=lista(dict(isa='PBXBuildFile',fileRef=i(6)))
def cel(n,nazwa,typ,prod,grupa,kl,faz,dep):
    O[i(faz)]=lista(dict(isa='PBXSourcesBuildPhase',buildActionMask=2147483647,files='()',runOnlyForDeploymentPostprocessing=0))
    O[i(faz+1)]=lista(dict(isa='PBXFrameworksBuildPhase',buildActionMask=2147483647,files='()',runOnlyForDeploymentPostprocessing=0))
    O[i(faz+2)]=lista(dict(isa='PBXResourcesBuildPhase',buildActionMask=2147483647,files=f'({i(12)},)'if n==10 else'()',runOnlyForDeploymentPostprocessing=0))
    O[i(n)]=lista(dict(isa='PBXNativeTarget',buildConfigurationList=i(kl),buildPhases=f'({i(faz)},{i(faz+1)},{i(faz+2)},)',buildRules='()',dependencies=dep,fileSystemSynchronizedGroups=f'({i(grupa)},)',name=nazwa,productName=nazwa,productReference=i(prod),productType=f'"com.apple.product-type.{typ}"'))
cel(10,'OstatniOgien','application',8,4,23,30,'()');cel(11,'Proby','bundle.ui-testing',9,5,26,40,f'({i(50)},)')
O[i(50)]=lista(dict(isa='PBXTargetDependency',target=i(10),targetProxy=i(51)))
O[i(51)]=lista(dict(isa='PBXContainerItemProxy',containerPortal=i(1),proxyType=1,remoteGlobalIDString=i(10),remoteInfo='OstatniOgien'))
D=dict(ONLY_ACTIVE_ARCH='YES',ENABLE_TESTABILITY='YES',SWIFT_OPTIMIZATION_LEVEL='"-Onone"',SWIFT_ACTIVE_COMPILATION_CONDITIONS='DEBUG',DEBUG_INFORMATION_FORMAT='dwarf')
konf(20,21,22,{**WSP,'DEBUG_INFORMATION_FORMAT':'"dwarf-with-dsym"','VALIDATE_PRODUCT':'YES','SWIFT_COMPILATION_MODE':'wholemodule'},{**D,'SWIFT_COMPILATION_MODE':'singlefile'})
konf(23,24,25,dict(PRODUCT_BUNDLE_IDENTIFIER='pl.ostatniogien.gra',PRODUCT_NAME='OstatniOgien',INFOPLIST_FILE='Info.plist',ASSETCATALOG_COMPILER_APPICON_NAME='AppIcon'),{})
konf(26,27,28,dict(PRODUCT_BUNDLE_IDENTIFIER='pl.ostatniogien.gra.proby',PRODUCT_NAME='Proby',TEST_TARGET_NAME='OstatniOgien'),{})
os.makedirs('OstatniOgien.xcodeproj/xcshareddata/xcschemes',exist_ok=True)
open('OstatniOgien.xcodeproj/project.pbxproj','w').write('// !$*UTF8*$!\n{archiveVersion = 1;classes = {};objectVersion = 77;objects = {\n'+'\n'.join(f'{k} = {v};'for k,v in O.items())+'\n};rootObject = %s;}\n'%i(1))
r=lambda n,p:f'<BuildableReference BuildableIdentifier="primary" BlueprintIdentifier="{i(n)}" BuildableName="{p}" BlueprintName="{p.split(".")[0]}" ReferencedContainer="container:OstatniOgien.xcodeproj"/>'
A=r(10,'OstatniOgien.app')
open('OstatniOgien.xcodeproj/xcshareddata/xcschemes/OstatniOgien.xcscheme','w').write(f'''<?xml version="1.0" encoding="UTF-8"?>
<Scheme LastUpgradeVersion="2600" version="1.7">
<BuildAction parallelizeBuildables="YES" buildImplicitDependencies="YES"><BuildActionEntries><BuildActionEntry buildForTesting="YES" buildForRunning="YES" buildForProfiling="YES" buildForArchiving="YES" buildForAnalyzing="YES">{A}</BuildActionEntry></BuildActionEntries></BuildAction>
<TestAction buildConfiguration="Debug" preferredScreenCaptureFormat="screenshots"><Testables><TestableReference skipped="NO">{r(11,'Proby.xctest')}</TestableReference></Testables></TestAction>
<LaunchAction buildConfiguration="Debug"><BuildableProductRunnable>{A}</BuildableProductRunnable></LaunchAction>
<ArchiveAction buildConfiguration="Release" revealArchiveInOrganizer="YES"/>
</Scheme>
''')
